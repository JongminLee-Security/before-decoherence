# 결맞음이 깨지기 전에

[![결맞음이 깨지기 전에: 타이틀 화면](art/cover.jpg)](https://jongminlee-security.github.io/before-decoherence/)

**[▶ 바로 하기](https://jongminlee-security.github.io/before-decoherence/)** (설치 없이 브라우저에서 열린다)

방세 내는 날까지 사흘, 통장 잔고 4,200원. "하룻밤 30만 원, 앉아서 듣기, 아무것도 모를 것." 수상한 고액 알바 공고를 보고 갔더니 지하 4층에 양자컴퓨터가 있었다. 공고 맨 밑에는 깨알 같은 글씨로 이렇게 적혀 있었다. "마지막 날 발표 있음."

아무것도 몰라도 되는 양자컴퓨터 입문 미연시다. 전등 스위치와 동전 던지기에서 시작해서 큐비트, 얽힘, 순간이동, 양자 암호, 그로버, 쇼어까지 열여섯 밤 동안 배운다.

## 들어 있는 것

- 이야기 열여섯 밤과 결말 네 개
- 직접 만져 보는 실험 21개. 계산은 브라우저 안의 작은 양자 시뮬레이터(`sim.js`)가 한다
- 퀴즈 29개와 마지막 날의 심사. 모르겠으면 힌트를 볼 수 있다
- 누르면 쉬운 뜻이 뜨는 낱말 33개. 수식은 켤 때만 보인다
- 장면마다 바뀌는 브금 11곡과 효과음

## 열여섯 밤

| 밤 | 제목 | 배우는 것 |
|---:|---|---|
| 1 | 스위치 하나 | 0과 1, 그리고 비트 |
| 2 | 넣은 걸 돌려줘 | 0과 1을 바꾸는 부품 |
| 3 | 절반의 절반 | 동전으로 배우는 확률 |
| 4 | 길을 열었더니 사라졌다 | 화살표 더하기 |
| 5 | 아직 안 정해진 칸 | 큐비트, 그리고 들여다보기 |
| 6 | 공을 돌려라 | 큐비트를 바꾸는 부품 |
| 7 | 떨어져도 맞는 답 | 큐비트 둘을 엮기 |
| 8 | 장갑이 아니라는 증거 | 짜고 치는 팀을 이기는 게임 |
| 9 | 이상한 택배 | 큐비트의 순간이동 |
| 10 | 훔쳐보면 티가 나는 열쇠 | 큐비트로 비밀 지키기 |
| 11 | 한 번만 물어볼게 | 양자컴퓨터가 빠르다는 말의 뜻 |
| 12 | 사물함 열여섯 개 | 정답을 키우는 검색 |
| 13 | 시곗바늘의 박자 | 숨은 되풀이 찾기 |
| 14 | 자물쇠를 여는 박자 | 쇼어의 방법 |
| 15 | 결맞음이 깨지기 전에 | 망가지기 쉬운 걸 지키는 법 |
| 16 | 시연회 | 배운 걸 내 말로 |

## 내 컴퓨터에서 열기

빌드 과정은 없다. 폴더를 받아서 작은 서버만 켜면 된다.

```bash
git clone https://github.com/JongminLee-Security/before-decoherence
cd before-decoherence
python3 -m http.server 8000
```

그다음 브라우저에서 `http://localhost:8000`을 연다. `index.html`을 바로 두 번 눌러 열면 브라우저가 소리 파일을 막아서 소리가 나지 않는다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `story1.js`, `story2.js` | 대본, 퀴즈, 심사, 결말. 줄 형식은 `story1.js` 맨 위에 적혀 있다 |
| `words.js` | 낱말 뜻 |
| `pics.js` | 칠판 그림 |
| `labs1.js`, `labs2.js` | 실험 21개 |
| `sim.js` | 양자 상태 시뮬레이터 |
| `sound.js`, `snd/` | 브금과 효과음 |
| `app.js`, `style.css`, `index.html` | 화면과 진행, 저장(브라우저 안에만 저장된다) |
| `art/` | 캐릭터, 배경, 로고, 표지 |
| `tools/` | 대본 점검기, 음악과 로고를 만든 스크립트 ([설명](tools/README.md)) |

## 라이선스

이 저장소의 대본, 코드, 그림, 음악은 [CC BY-NC-ND 4.0](LICENSE)([한국어 요약](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko))으로 공개한다.

- **된다:** 출처를 밝히고, 상업 목적이 아니면, 고치지 않은 그대로 복사하고 퍼뜨릴 수 있다.
- **안 된다:** 상업적으로 쓰는 것, 고친 버전을 퍼뜨리는 것.
- **출처 표기 예:** 결맞음이 깨지기 전에, Jongmin Lee, https://github.com/JongminLee-Security/before-decoherence, CC BY-NC-ND 4.0

`font/`에 든 Cormorant Garamond는 [SIL Open Font License 1.1](font/OFL.txt)을 따른다.

## 만든 사람과 출처

- 기획은 Jongmin Lee, 글과 코드와 음악은 Claude, 그림은 Gemini로 만들었다. 인물은 모두 가상의 성인이다.
- 배우는 순서는 Thomas G. Wong의 [Introduction to Classical and Quantum Computing](https://www.thomaswong.net/)(2022, 저자가 PDF를 무료 공개)을 길잡이로 삼았다. 대사, 비유, 문제, 실험은 새로 썼다.
- 악기 소리는 [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS)(S. Christian Collins), 단추 소리 일부는 [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds)(CC0)를 썼다.
- 글꼴은 나눔스퀘어라운드(네이버), 함렛(로고), Cormorant Garamond를, 수식 표시는 [KaTeX](https://katex.org/)를 쓴다.
