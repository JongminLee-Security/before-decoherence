# 도구

사이트를 여는 데는 필요 없다. 대본이나 음악, 로고를 고칠 때만 쓴다.

## 대본 점검

```bash
node tools/check.js
```

표정 이름, 빠진 항목, 너무 긴 대사, 설명 없이 나온 어려운 말을 찾아 준다. 문제가 없으면 "문제 없음"이 나온다.

## 음악과 효과음

악보는 `music/tracks.py`에 글로 적혀 있고, 효과음은 `music/sfx.py`가 만든다. Node, Python(numpy, scipy), ffmpeg가 필요하다.

```bash
cd tools/music
npm install
git clone --depth 1 https://github.com/mrbumpy409/GeneralUser-GS src/GeneralUser-GS
git clone --depth 1 https://github.com/Calinou/kenney-interface-sounds src/kenney-interface-sounds
git clone --depth 1 https://github.com/Calinou/kenney-ui-audio src/kenney-ui-audio
python3 tracks.py          # 전체. 한 곡만 만들려면 python3 tracks.py lab
python3 sfx.py             # tracks.py를 한 번 돌린 다음에
python3 apply.py           # snd/로 옮기고 sound.js의 길이 표를 맞춘다
```

## 로고와 아이콘

Python(fonttools, brotli)이 필요하다. `art/logo.svg`와 `art/icon.svg`를 새로 쓴다.

```bash
cd tools/logo
npm install
python3 logo.py
python3 icon.py
```
