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
  for file in dist/assets/audio/[0-9][0-9].mp3; do
    [ -s "$file" ] || continue
    number=${file##*/}
    number=${number%.mp3}
    [ "$number" != 00 ] || continue
    printf '%s"%s"' "$separator" "$number"
    separator=', '
  done
  printf '];\n'
} > dist/audio-files.js

# Bust browser caches when the deployed scripts, manifest or styles change.
for asset in audio-files.js player.js style.css; do
  version=$(cksum < "dist/$asset")
  version=${version%% *}
  sed "s|\"$asset\"|\"$asset?v=$version\"|g" dist/index.html > dist/index.tmp
  mv dist/index.tmp dist/index.html
done

test -s dist/index.html

# Publish the New Year game as a separate page.
mkdir -p dist/game-2027
cp src/game-2027.html dist/game-2027/index.html
test -s dist/game-2027/index.html
