#!/usr/bin/env python3
"""Upload an image and poll its job status, logging every change with timestamps.

Usage:
    python3 upload_and_poll.py

This script:
1. POSTs a multipart form to /api/v1/workspaces/{workspace_id}/images with field name "file"
2. Polls GET /api/v1/jobs/{image_id} every 2 seconds
3. Logs each status change with a timestamp to stdout
4. Runs for up to 10 minutes (300 polls) or until the job reaches completed/failed
5. Prints the final image list GET response body for reference

The workspace_id is set to the Frontend Wired Workspace UUID which currently has
zidane.jpg (processing) and bus.jpg (completed).
"""

import requests
import time
import sys
import os
from datetime import datetime

# Configuration
API_BASE = os.environ.get('API_BASE', 'http://127.0.0.1:8000')
WORKSPACE_ID = 'a7328f19-2483-42cd-a512-a8cbeb77ed68'  # Frontend Wired Workspace
IMAGE_PATH = os.environ.get('IMAGE_PATH', r'C:\Users\jeevan raja\videomind\backend\venv\Lib\site-packages\ultralytics\assets\bus.jpg')
POLL_INTERVAL = 2  # seconds
MAX_POLLS = 300  # ~10 minutes

def log(msg):
    """Print a timestamped message."""
    ts = datetime.now().strftime('%H:%M:%S')
    print(f'[{ts}] {msg}', flush=True)

def main():
    # Step 1: Upload the image
    log(f'Uploading image from {IMAGE_PATH} to workspace {WORKSPACE_ID}...')
    try:
        with open(IMAGE_PATH, 'rb') as f:
            files = {'file': (os.path.basename(IMAGE_PATH), f, 'image/jpeg')}
            data = {'workspace_id': WORKSPACE_ID}
            resp = requests.post(f'{API_BASE}/api/v1/workspaces/{WORKSPACE_ID}/images',
                                files=files, data=data)
        if resp.status_code != 200:
            log(f'ERROR: upload failed with status {resp.status_code}')
            log(resp.text)
            sys.exit(1)
        image = resp.json()
        image_id = image['id']
        log(f'Upload successful: image_id={image_id}, filename={image["filename"]}, status={image["status"]}')
    except Exception as e:
        log(f'ERROR: upload exception: {e}')
        sys.exit(1)

    # Step 2: Poll the job status
    log(f'Starting job polling every {POLL_INTERVAL}s (max {MAX_POLLS} polls = {MAX_POLLS*POLL_INTERVAL}s)')
    log('-' * 60)

    last_status = None
    poll_count = 0
    completed = False

    try:
        for i in range(MAX_POLLS):
            poll_count = i + 1
            try:
                job_resp = requests.get(f'{API_BASE}/api/v1/jobs/{image_id}', timeout=10)
                if job_resp.status_code == 404:
                    # Job row not created yet - this is normal during the initial window
                    current_status = 'pending (job row not yet created)'
                elif job_resp.status_code == 200:
                    job = job_resp.json()
                    current_status = job.get('status', 'unknown')
                    error_msg = job.get('error_message')
                    if error_msg:
                        current_status += f' (error: {error_msg})'
                else:
                    current_status = f'HTTP {job_resp.status_code}'
            except Exception as e:
                current_status = f'exception: {e}'

            # Log status changes only
            if current_status != last_status:
                log(f'poll #{poll_count}: status = {current_status}')
                last_status = current_status

            # Check if job finished
            if current_status in ('completed', 'failed'):
                completed = True
                log(f'Job finished with status: {current_status}')
                break

            time.sleep(POLL_INTERVAL)
    except KeyboardInterrupt:
        log('Polling interrupted by user')

    # Step 3: Fetch the final image list for reference
    log('-' * 60)
    log('Fetching final image list...')
    try:
        list_resp = requests.get(f'{API_BASE}/api/v1/workspaces/{WORKSPACE_ID}/images', timeout=10)
        if list_resp.status_code == 200:
            images = list_resp.json()
            log(f'Images in workspace {WORKSPACE_ID}:')
            for img in images:
                log(f'  - {img["filename"]} (id={img["id"]}, status={img["status"]}, created_at={img["created_at"]})')
        else:
            log(f'Failed to fetch image list: status {list_resp.status_code}')
    except Exception as e:
        log(f'Error fetching image list: {e}')

    # Summary
    elapsed = poll_count * POLL_INTERVAL
    log('-' * 60)
    log(f'Summary: {poll_count} polls completed in {elapsed}s')
    if completed:
        log('Job reached a terminal status (completed/failed).')
    else:
        log('Max polls reached; job may still be in progress.')

if __name__ == '__main__':
    main()
