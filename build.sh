#!/bin/sh
set -eu

cd "$(dirname "$0")"
mkdir -p dist

# Replace the generated output so removed source assets cannot survive a rebuild.
rm -rf dist/index.html dist/style.css dist/player.js dist/audio-files.js dist/assets
cp src/index.html src/style.css src/player.js dist/
cp -R src/assets dist/assets

# Include controls only for tracks with a corresponding non-empty MP3.
{
  printf 'window.giftAudioTracks = ['
  separator=''
  for file in dist/assets/audio/[01][0-9].mp3 dist/assets/audio/20.mp3; do
    [ -s "$file" ] || continue
    number=${file##*/}
    number=${number%.mp3}
    [ "$number" != 00 ] || continue
    printf '%s"%s"' "$separator" "$number"
    separator=', '
  done
  printf '];\n'
} > dist/audio-files.js

test -s dist/index.html
