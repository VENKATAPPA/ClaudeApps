#Requires -Version 5.1
<#
.SYNOPSIS
    YouTube Video Uploader - Automated Setup & Upload Tool
.DESCRIPTION
    Installs prerequisites, configures Google OAuth credentials,
    collects video metadata, and uploads to YouTube with thumbnail
    and scheduled publish time.
.NOTES
    Requires: Python 3.8+, Google Cloud project with YouTube Data API v3 enabled
#>

Set-StrictMode -Version Latest
$ErrorActionPreference = "Continue"

# ---------------------------------------------------------------------------
# Helpers  (same pattern as JSP script - reusable across any setup script)
# ---------------------------------------------------------------------------
function Write-Banner {
    param([string]$Text)
    $line = "=" * ($Text.Length + 6)
    Write-Host ""
    Write-Host "+$line+" -ForegroundColor Cyan
    Write-Host "|   $Text   |" -ForegroundColor Cyan
    Write-Host "+$line+" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Step  { param([string]$T); Write-Host "  >> $T" -ForegroundColor Yellow }
function Write-OK    { param([string]$T); Write-Host "  OK $T" -ForegroundColor Green }
function Write-Info  { param([string]$T); Write-Host "   . $T" -ForegroundColor White }
function Write-Warn  { param([string]$T); Write-Host "  !! $T" -ForegroundColor Magenta }
function Write-Cmd   { param([string]$T); Write-Host "     $T" -ForegroundColor Cyan }

function Confirm-Continue {
    param([string]$Msg = "Press Enter to continue...")
    Read-Host "`n  $Msg" | Out-Null
}

function Test-Cmd {
    param([string]$Name)
    return ($null -ne (Get-Command $Name -ErrorAction SilentlyContinue))
}

function Refresh-EnvPath {
    $machinePath = [System.Environment]::GetEnvironmentVariable('PATH', 'Machine')
    $userPath    = [System.Environment]::GetEnvironmentVariable('PATH', 'User')
    $env:PATH    = $machinePath + ';' + $userPath
}

# ---------------------------------------------------------------------------
# Banner
# ---------------------------------------------------------------------------
Clear-Host
Write-Host ''
Write-Host '  +----------------------------------------------------------+' -ForegroundColor Cyan
Write-Host '  |   YouTube Video Uploader - Automated Setup               |' -ForegroundColor Cyan
Write-Host '  |   Uploads video with metadata, thumbnail & schedule      |' -ForegroundColor Cyan
Write-Host '  +----------------------------------------------------------+' -ForegroundColor Cyan
Write-Host ''

# ---------------------------------------------------------------------------
# Step 1 - Check & Install Prerequisites
# ---------------------------------------------------------------------------
Write-Banner 'Step 1: Checking Prerequisites'

# Python
Write-Step 'Checking Python...'
if (Test-Cmd 'python') {
    $pyVer = python --version 2>&1
    Write-OK "Python found: $pyVer"
} else {
    Write-Warn 'Python not found. Opening download page...'
    Start-Process 'https://www.python.org/downloads/'
    Confirm-Continue 'Install Python (check "Add to PATH"), then press Enter...'
    Refresh-EnvPath
}

# pip packages for YouTube API
Write-Step 'Installing required Python packages...'
python -m pip install --upgrade --quiet google-api-python-client google-auth-httplib2 google-auth-oauthlib 2>&1 | Out-Null
Write-OK 'Google API client libraries installed.'

# ---------------------------------------------------------------------------
# Step 2 - Google OAuth Setup
# ---------------------------------------------------------------------------
Write-Banner 'Step 2: Google OAuth Credentials Setup'

$credPath = "$HOME\.youtube-uploader\client_secret.json"
$credDir  = "$HOME\.youtube-uploader"

if (-not (Test-Path $credDir)) {
    New-Item -ItemType Directory -Force -Path $credDir | Out-Null
}

if (Test-Path $credPath) {
    Write-OK "client_secret.json already exists at: $credPath"
} else {
    Write-Info 'You need a Google Cloud OAuth client_secret.json file.'
    Write-Info 'Follow these steps:'
    Write-Host ''
    Write-Cmd '1. Go to: https://console.cloud.google.com'
    Write-Cmd '2. Create a new project (or select existing)'
    Write-Cmd '3. Enable "YouTube Data API v3" in APIs & Services'
    Write-Cmd '4. Go to Credentials -> Create Credentials -> OAuth 2.0 Client ID'
    Write-Cmd '5. Choose "Desktop app" as application type'
    Write-Cmd '6. Download the JSON file'
    Write-Host ''
    Start-Process 'https://console.cloud.google.com/apis/credentials'
    Confirm-Continue 'Download client_secret.json, then press Enter...'

    # Ask user where they saved the file
    $downloadedPath = (Read-Host "  Paste the full path to your downloaded client_secret.json").Trim().Trim('"')
    if (Test-Path $downloadedPath) {
        Copy-Item $downloadedPath $credPath
        Write-OK "Credentials saved to: $credPath"
    } else {
        Write-Warn "File not found at: $downloadedPath"
        Write-Warn "Please manually copy it to: $credPath"
    }
}

# ---------------------------------------------------------------------------
# Step 3 - Collect Video File & Metadata
# ---------------------------------------------------------------------------
Write-Banner 'Step 3: Video File & Metadata'

# Video file path
$videoPath = ''
while (-not (Test-Path $videoPath)) {
    $videoPath = (Read-Host '  Enter full path to your video file (e.g. C:\Videos\myvideo.mp4)').Trim().Trim('"')
    if (-not (Test-Path $videoPath)) {
        Write-Warn 'File not found. Please check the path and try again.'
    }
}
Write-OK "Video: $videoPath"

# Title
$videoTitle = ''
while ([string]::IsNullOrWhiteSpace($videoTitle)) {
    $videoTitle = (Read-Host '  Video title').Trim()
}
Write-OK "Title: $videoTitle"

# Description
Write-Info 'Enter video description (press Enter twice when done):'
$descLines = @()
$prevLine  = 'x'
while ($true) {
    $line = Read-Host '  '
    if ($line -eq '' -and $prevLine -eq '') { break }
    $descLines += $line
    $prevLine = $line
}
$videoDescription = $descLines -join "`n"
Write-OK 'Description captured.'

# Tags
$tagsInput = (Read-Host '  Enter tags (comma-separated, e.g. tech,tutorial,ai)').Trim()
$videoTags = ($tagsInput -split ',') | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' }
Write-OK "Tags: $($videoTags -join ', ')"

# Category
Write-Host ''
Write-Info 'YouTube Category IDs:'
Write-Cmd '  1=Film  2=Autos  10=Music  15=Pets  17=Sports  20=Gaming'
Write-Cmd '  22=People  23=Comedy  24=Entertainment  25=News  26=HowTo  28=Science'
$categoryId = (Read-Host '  Enter category ID (default: 22 for People & Blogs)').Trim()
if ([string]::IsNullOrWhiteSpace($categoryId)) { $categoryId = '22' }
Write-OK "Category ID: $categoryId"

# Privacy
Write-Host ''
Write-Host '  Privacy setting:' -ForegroundColor White
Write-Host '    [1] Public' -ForegroundColor White
Write-Host '    [2] Unlisted' -ForegroundColor White
Write-Host '    [3] Private' -ForegroundColor White
$privacyChoice = ''
while ($privacyChoice -ne '1' -and $privacyChoice -ne '2' -and $privacyChoice -ne '3') {
    $privacyChoice = (Read-Host '  Enter choice (1, 2, or 3)').Trim()
}
$privacyStatus = switch ($privacyChoice) { '1' { 'public' } '2' { 'unlisted' } '3' { 'private' } }
Write-OK "Privacy: $privacyStatus"

# Thumbnail
$thumbnailPath = ''
$hasThumbnail  = $false
$thumbInput    = (Read-Host '  Path to thumbnail image (JPG/PNG, press Enter to skip)').Trim().Trim('"')
if ($thumbInput -ne '' -and (Test-Path $thumbInput)) {
    $thumbnailPath = $thumbInput
    $hasThumbnail  = $true
    Write-OK "Thumbnail: $thumbnailPath"
} elseif ($thumbInput -ne '') {
    Write-Warn 'Thumbnail file not found - will upload without thumbnail.'
} else {
    Write-Info 'No thumbnail - skipping.'
}

# Schedule (only if private)
$publishAt  = ''
$hasSchedule = $false
if ($privacyStatus -eq 'private') {
    $schedInput = (Read-Host '  Schedule publish time? (e.g. 2025-12-31T18:00:00Z, or press Enter to skip)').Trim()
    if ($schedInput -ne '') {
        $publishAt   = $schedInput
        $hasSchedule = $true
        Write-OK "Scheduled for: $publishAt"
    }
}

# ---------------------------------------------------------------------------
# Step 4 - Write Python uploader script
# ---------------------------------------------------------------------------
Write-Banner 'Step 4: Preparing Upload Script'

$uploaderPath = "$credDir\uploader.py"

# Build the tags Python list string
$tagsForPython = ($videoTags | ForEach-Object { "`"$_`"" }) -join ', '

# Build publish_at line for Python
$publishAtLine = if ($hasSchedule) {
    "publish_at = `"$publishAt`""
} else {
    "publish_at = None"
}

$thumbnailLine = if ($hasThumbnail) {
    "THUMBNAIL_PATH = r`"$thumbnailPath`""
} else {
    "THUMBNAIL_PATH = None"
}

$pythonScript = @"
"""
YouTube Video Uploader
Auto-generated by setup-youtube-upload.ps1
"""
import os
import json
import pickle
import sys

from google.auth.transport.requests import Request
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

# ---------------------------------------------------------------------------
# Configuration  (auto-filled by PowerShell)
# ---------------------------------------------------------------------------
CLIENT_SECRET_PATH = r"$credPath"
TOKEN_PICKLE_PATH  = r"$credDir\token.pickle"
VIDEO_PATH         = r"$videoPath"
THUMBNAIL_PATH     = $($thumbnailLine.Split('=')[1].Trim())

VIDEO_TITLE       = """$videoTitle"""
VIDEO_DESCRIPTION = """$videoDescription"""
VIDEO_TAGS        = [$tagsForPython]
CATEGORY_ID       = "$categoryId"
PRIVACY_STATUS    = "$privacyStatus"
$publishAtLine

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]

# ---------------------------------------------------------------------------
# Authenticate
# ---------------------------------------------------------------------------
def authenticate():
    creds = None
    if os.path.exists(TOKEN_PICKLE_PATH):
        with open(TOKEN_PICKLE_PATH, "rb") as f:
            creds = pickle.load(f)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(CLIENT_SECRET_PATH, SCOPES)
            creds = flow.run_local_server(port=0)
        with open(TOKEN_PICKLE_PATH, "wb") as f:
            pickle.dump(creds, f)
    return build("youtube", "v3", credentials=creds)

# ---------------------------------------------------------------------------
# Upload video
# ---------------------------------------------------------------------------
def upload_video(youtube):
    body = {
        "snippet": {
            "title":       VIDEO_TITLE,
            "description": VIDEO_DESCRIPTION,
            "tags":        VIDEO_TAGS,
            "categoryId":  CATEGORY_ID,
        },
        "status": {
            "privacyStatus":          PRIVACY_STATUS,
            "selfDeclaredMadeForKids": False,
        }
    }

    # Add scheduled publish time if set
    if publish_at:
        body["status"]["publishAt"] = publish_at
        body["status"]["privacyStatus"] = "private"  # must be private when scheduling

    media = MediaFileUpload(VIDEO_PATH, chunksize=-1, resumable=True)
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)

    print("  Uploading... (this may take a while)")
    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            pct = int(status.progress() * 100)
            print(f"  Progress: {pct}%", end="\r")

    video_id = response["id"]
    print(f"\n  Upload complete! Video ID: {video_id}")
    print(f"  URL: https://www.youtube.com/watch?v={video_id}")
    return video_id

# ---------------------------------------------------------------------------
# Set thumbnail
# ---------------------------------------------------------------------------
def set_thumbnail(youtube, video_id):
    if not THUMBNAIL_PATH or not os.path.exists(THUMBNAIL_PATH):
        return
    print("  Setting thumbnail...")
    youtube.thumbnails().set(
        videoId=video_id,
        media_body=MediaFileUpload(THUMBNAIL_PATH)
    ).execute()
    print("  Thumbnail set.")

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print("\n  Authenticating with YouTube...")
    youtube = authenticate()
    print("  Authenticated.\n")
    video_id = upload_video(youtube)
    set_thumbnail(youtube, video_id)
    print("\n  Done!")
"@

$pythonScript | Set-Content -Path $uploaderPath -Encoding UTF8
Write-OK "Uploader script written to: $uploaderPath"

# ---------------------------------------------------------------------------
# Step 5 - Run the upload
# ---------------------------------------------------------------------------
Write-Banner 'Step 5: Uploading to YouTube'

Write-Info 'A browser window will open for Google sign-in on first run.'
Write-Info 'Sign in and grant YouTube upload permission.'
Write-Host ''
Confirm-Continue 'Ready to upload? Press Enter to start...'

Write-Step 'Running uploader...'
python $uploaderPath

# ---------------------------------------------------------------------------
# Done
# ---------------------------------------------------------------------------
Write-Banner 'Setup Complete!'

Write-Host '  What was configured:' -ForegroundColor Green
Write-OK 'Google API Python libraries'
Write-OK "OAuth credentials at: $credPath"
Write-OK "Uploader script at:   $uploaderPath"
Write-OK "Auth token cached at: $credDir\token.pickle"
Write-Host ''
Write-Host '  To upload another video next time, just run:' -ForegroundColor Yellow
Write-Cmd "  python `"$uploaderPath`""
Write-Info '(Edit the Configuration section in uploader.py to change video details)'
Write-Host ''
