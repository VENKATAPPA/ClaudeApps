#!/usr/bin/env python3
"""
Resize TVS logo to multiple sizes for responsive web design.
Generates: favicon, small, medium, large, and extra-large variants.
"""

from PIL import Image
import os

# Source logo path
source_logo = r"D:\Claude Apps\Realestatge\TVS.RealEstate.ReactWeb\public\TVS_Sticker_81.16x56.png"
output_dir = r"D:\Claude Apps\Realestatge\TVS.RealEstate.ReactWeb\public"

# Define logo sizes (name, width, height)
sizes = [
    ("TVS_Logo_favicon.ico", 32, 32),          # Favicon
    ("TVS_Logo_small.png", 64, 64),            # Small (mobile header)
    ("TVS_Logo_medium.png", 128, 128),         # Medium (tablet)
    ("TVS_Logo_large.png", 256, 256),          # Large (desktop)
    ("TVS_Logo_xlarge.png", 512, 512),         # Extra large (high DPI)
    ("TVS_Logo_responsive.png", 150, 105),     # Responsive (16:9 aspect ratio)
]

# Open original image
print(f"Opening: {source_logo}")
img = Image.open(source_logo)
print(f"Original size: {img.size}")

# Resize to each size variant
for filename, width, height in sizes:
    output_path = os.path.join(output_dir, filename)
    resized = img.resize((width, height), Image.Resampling.LANCZOS)
    resized.save(output_path, "PNG" if filename.endswith(".png") else "ICO")
    print(f"✓ Generated: {filename} ({width}x{height})")

print("\n✅ Logo resizing complete!")
print(f"\nGenerated files in: {output_dir}")
print("\nRecommended usage:")
print("  - Favicon: <link rel='icon' href='/TVS_Logo_favicon.ico'>")
print("  - Mobile (< 640px): <img src='/TVS_Logo_small.png' alt='TVS Real Estate'>")
print("  - Tablet (640-1024px): <img src='/TVS_Logo_medium.png' alt='TVS Real Estate'>")
print("  - Desktop (> 1024px): <img src='/TVS_Logo_large.png' alt='TVS Real Estate'>")
