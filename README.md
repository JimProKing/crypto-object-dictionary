# 암호학 책 한 권을 '객체 26개 · 모듈 181개'로 다시 엮었다

> 암호 코드가 안 읽혔던 건 수학이 너무 어려워서가 아니라, 상자 안에서 무슨 일이 일어나는지 한 번도 손으로 해 보지 않았기 때문이다.

[![암호학 객체 사전](docs/img/hero.png)](https://jimproking.github.io/crypto-object-dictionary/)

- **바로 보기**: <https://jimproking.github.io/crypto-object-dictionary/>
- **앞선 작업**: [딥러닝 객체 사전](https://github.com/JimProKing/deep-learning-object-dictionary). 같은 방식으로 만들었다.

설치나 로그인 없이 링크를 누르면 웹에서 바로 열어 볼 수 있다.

---

## 책을 다 읽었는데도 코드가 안 읽혔다

《리얼월드 암호학》을 DAY 01부터 DAY 21까지 공부하면서 날마다 파이썬 스크립트를 돌려 결과를 확인했다. SHA-256에 `hello`와 `hellp`를 넣으면 지문이 완전히 달라지는 것도, AES-GCM 암호문을 한 바이트 고치면 `InvalidTag`가 나는 것도 화면으로 봤다.

그런데 남이 짠 코드를 열면 여전히 첫 줄부터 막혔다.

```python
AESGCM(key).encrypt(nonce, plaintext, associated_data)
```

`nonce`는 왜 따로 받지? 같은 값을 두 번 쓰면 무슨 일이 생기지? `associated_data`는 암호화되는 건가, 안 되는 건가?

원인은 두 가지였다.

**첫째, 책의 '장' 단위로 공부했기 때문이다.** 해시는 2장, MAC은 3장, 인증 암호화는 4장에 있지만 코드에서 만나는 건 `hashlib.sha256`, `hmac.new`, `AESGCM` 같은 **객체**다. HMAC 한 줄을 이해하려면 세 장을 오가야 했다.

**둘째, 상자를 열어 본 적이 없었다.** `pow(g, a, p)` 한 줄은 돌려 봤지만, 그 안에서 거듭제곱의 나머지가 어떻게 계산되는지는 손으로 해 본 적이 없었다. 그래서 p가 작으면 왜 깨지는지, 같은 논스를 쓰면 왜 키가 새는지 감으로 알 수 없었다.

그래서 두 가지를 했다. 먼저 SHA-256을 8비트로, AES를 한 바이트로, RSA를 n = 33으로 줄여 **종이 위에서 끝까지 계산하는 실습지 17개**를 만들었다. 그리고 책 전체를 코드에서 만나는 **객체 단위**로 다시 엮었다.

---

## 다시 엮으며 세운 다섯 가지 원칙

### 1. 목차 대신 코드의 '객체' 단위로 묶는다

책의 장과 DAY 21개를 해체해 26개의 객체로 재구성했다. 바이트, XOR, 해시, HMAC, AES, 운영 모드, AEAD, 디피-헬먼, RSA, 서명, HKDF, TLS, 래칫, OTP, 머클 트리처럼 실제 소스코드에서 마주치는 단위 그대로다.

### 2. 객체를 다시 '개념 하나짜리 모듈'로 쪼갠다

객체 하나를 평균 7개의 모듈로 나눠 전체 181개가 됐다. 모듈 하나는 한 화면에 들어오는 분량이고, 개념이 둘이면 모듈도 둘이다.

### 3. 긴 설명 대신 손으로 계산되는 숫자로 보여 준다

모든 모듈에는 손으로 따라갈 수 있는 작은 숫자 예시가 있다. 디피-헬먼을 문단으로 설명하는 대신 이렇게 보여 준다.

```
p = 23, g = 5
Alice: 비밀 6   →  5^6  mod 23 = 8    공개
Bob:   비밀 15  →  5^15 mod 23 = 19   공개
Alice: 19^6 mod 23 = 2   Bob: 8^15 mod 23 = 2     ← 둘만 아는 비밀
```

숫자는 손계산 실습지와 같은 장난감(TH8, TB8, p = 23, n = 33)을 쓴다. 실습지에서 손으로 구한 값과 사이트의 값이 그대로 맞는다.

### 4. 제목만 읽어도 결론이 남게 쓴다

"논스에 대하여" 대신 "같은 논스를 두 번 쓰면 두 평문의 XOR이 샌다"처럼 결론을 제목으로 삼았다. 제목만 훑어도 요점이 남는다.

### 5. 코드는 실제로 돌아가는 것만 싣는다

코드는 `hashlib`, `hmac`, `secrets`와 `cryptography` 패키지로 쓴 진짜 코드이고, 줄마다 그 줄이 하는 일과 바이트 크기의 변화를 나란히 적었다. 한 객체의 코드를 위에서 아래로 이어 붙이면 스크립트 하나가 되고, **푸시할 때마다 GitHub Actions가 26개 객체의 코드를 전부 실제로 돌려 본다.** 해설에 적힌 `→ 값`도 돌려서 나온 값이다.

---

## 세 가지 화면 구성

### 01 · [손계산](https://jimproking.github.io/crypto-object-dictionary/showcase.html)

종이와 펜으로 푸는 실습지 17개를 공정 그림 127장으로 잘라 객체별로 배치했다. 옆에는 그 객체의 개념 목록이 붙어 있다. 실습지는 브라우저에서 빈칸에 쓰면 바로 채점되고, 인쇄하면 A4 빈칸 실습지가 된다. 실습마다 검산용 Colab 노트북과 레포가 따로 있다.

![손계산](docs/img/spread.png)

### 02 · [마인드맵](https://jimproking.github.io/crypto-object-dictionary/mindmap.html)

26개 객체가 어떻게 이어지는지 보여 주는 지도다. 객체를 누르면 **먼저 알아야 할 것**과 **이걸 알면 열리는 것**이 선으로 이어진다. '흐름' 보기로 바꾸면 바이트와 나머지 계산에서 TLS와 블록체인까지 무엇 위에 무엇이 쌓이는지 위에서 아래로 펼쳐진다.

![마인드맵](docs/img/map.png)

### 03 · [실습설명서](https://jimproking.github.io/crypto-object-dictionary/lab.html)

메인 화면이다. 모든 모듈은 **제목(결론) → 핵심 한 줄 → 손계산 숫자 → 코드와 줄별 해설 → 흔한 착각** 순서로 되어 있다. 객체 머리에는 그 객체를 손으로 해 보는 실습지 링크가 붙어 있다.

`F` 키를 누르면 모듈이 한 장씩 화면에 꽉 차는 촬영 모드가 되고 방향키로 넘긴다. `/` 키로 개념이나 함수 이름을 바로 찾는다.

![실습설명서](docs/img/lab.png)

---

## 실제 모듈 예시

### 보낸 적 없는 비밀을 둘이 똑같이 갖는다

디피-헬먼을 "이산 로그 문제의 어려움에 기반한 키 합의"라고 설명하는 대신, 손계산 실습지와 같은 p = 23, g = 5로 끝까지 계산해 보여 준다. 2라는 숫자는 한 번도 통로를 지나지 않았다.

```
Alice:  B^a = 19^6 mod 23 = 2
Bob:    A^b = 8^15 mod 23 = 2
        둘 다 5^(6×15) = 5^90          지수 곱하는 순서만 다르다
```

![디피-헬먼](docs/img/f1.png)

### 같은 키로 논스를 재사용하면 평문이 샌다

AES-GCM의 암호화 부분은 CTR이다. 논스가 같으면 키 스트림이 같고, 두 암호문을 XOR하면 키가 지워져 평문끼리의 XOR이 남는다. 바이트 두 개로 확인한다.

```
논스 A 로 NO  4E 4F  →  79 0F      키 스트림 37 40
논스 A 로 HI  48 49  →  7F 09      같은 키 스트림
79 0F ⊕ 7F 09 = 06 06 = NO ⊕ HI    키 없이 평문 관계
```

![논스 재사용](docs/img/f2.png)

### HMAC은 키를 안쪽과 바깥쪽에 두 번 넣는다

`hmac.new(key, msg, "sha256")` 한 줄 안에서 일어나는 일을 8비트 장난감 해시 TH8로 펼친다. 바깥 해시가 안쪽 상태를 덮기 때문에, `해시(키 ‖ 메시지)`에서 통하던 길이 확장 위조가 HMAC에서는 빗나간다. 코드 칸에서는 같은 구조를 SHA-256으로 직접 조립해 `hmac.new`의 결과와 맞춰 본다.

![HMAC](docs/img/f3.png)

---

## 다루는 범위

| 그룹 | 객체 | 모듈 | 다루는 내용 |
| --- | :---: | :---: | --- |
| 기초 재료 | 3 | 19 | 바이트와 16진수 · XOR · 나머지 연산 |
| 해시와 인증 | 3 | 22 | 해시 함수 · MAC · HMAC · 비밀번호 해시 |
| 대칭 암호 | 3 | 22 | 블록 암호 AES · 운영 모드 · 인증 암호화 |
| 공개 키 | 4 | 27 | 디피-헬먼 · 타원곡선 키 교환 · RSA · 하이브리드 암호화 |
| 서명과 증명 | 2 | 16 | 디지털 서명 · 슈노어 · 영지식 증명 |
| 난수와 키 | 3 | 21 | 난수 · 키 파생 · 비밀 분산 |
| 프로토콜 | 3 | 21 | TLS · 래칫 · 종단 간 암호화 · OTP |
| 해시 구조물 | 2 | 13 | 머클 트리 · 작업 증명 |
| 구현과 그다음 | 3 | 20 | 사이드채널 · 해시 기반 서명 · 동형 암호 |

바이트를 16진수로 읽는 데서 출발해 TLS 핸드셰이크, 시그널 래칫, 머클 트리, 해시 기반 서명, 동형 암호까지 다룬다.

---

## 누가 보면 좋을까

- 암호학 책을 읽었는데 `cryptography` 코드가 여전히 주문처럼 보이는 사람
- 논스, 솔트, IV, 패딩이 매번 헷갈리는 사람
- 디피-헬먼과 RSA를 **수식 대신 두 자리 숫자로** 손으로 따라가 보고 싶은 사람
- 보안 공부를 하다가 "왜 이렇게 만들면 깨지는지"를 직접 깨 보며 확인하고 싶은 사람
- 스터디나 발표에서 화면에 띄워 놓고 함께 볼 자료가 필요한 사람

---

## 제작 방식과 참고할 점

- 별도의 빌드 도구나 외부 라이브러리 없이 순수 HTML·CSS·JS로만 구현했다. 저장소를 내려받아 `index.html`을 열면 인터넷 연결 없이도 그대로 작동한다.
- 손계산 실습지를 만들고, 내용을 객체 단위로 구조화해 웹 화면으로 구현하는 과정에는 Claude Code를 함께 활용했다.
- 코드는 전부 실행 검사를 거친다(`node tools/verify.js`). 다만 숫자 예시와 설명에 미처 발견하지 못한 오류가 있을 수 있다. 틀린 곳을 [이슈](https://github.com/JimProKing/crypto-object-dictionary/issues)로 남겨 주면 바로 반영하겠다.
- 장난감 암호(TH8, TB8, n = 33 RSA)는 학습용이다. 손으로 계산할 수 있다는 것은 손으로 깰 수 있다는 뜻이다. 실제로는 코드 칸의 라이브러리를 쓴다.

### 저장소 구조

```
index.html · showcase.html · mindmap.html · lab.html   화면 넷
assets/          공통 엔진(core.js) · 스타일 · 데이터 목록(load.js) · 실습지 목록(sheets.js)
data/            객체 데이터 9개 파일. 형식과 글 규칙은 data/FORMAT.md
sheets/          손계산 실습지 공정 그림 (실습 모듈 번호별)
tools/check.js   데이터 형식 검사       node tools/check.js
tools/verify.js  코드 실행 검사         node tools/verify.js   (pip install cryptography)
tools/layout_audit.py  화면 깨짐 검사     python tools/layout_audit.py   (pip install playwright)
                 모든 모듈을 16가지 화면 폭에서 그려 글자 꺾임 · 넘침 · 겹침 · 표기 노출을 찾는다
tools/make_sheets.py  실습지 그림과 sheets.js 를 원본 폴더에서 다시 만든다
```

`main`에 푸시하면 GitHub Actions가 형식 검사와 코드 실행 검사를 거쳐 Pages에 올린다.

### 손계산 실습 레포

| 번호 | 실습 | 손으로 하는 것 | 바로 열기 |
| :-: | --- | --- | --- |
| 10 | [무작위성과 키 파생](https://github.com/JimProKing/randomness_and_kdf_study) | 흔한 난수 생성기의 다음 출력을 맞히고 상수까지 복구한다. 그리고 비밀 하나에서 용도별 키를 뽑아낸다. | [실습지](https://claude.ai/artifact/6bxqTYHctC5AhUdK353ck6) · [노트북](https://colab.research.google.com/github/JimProKing/randomness_and_kdf_study/blob/main/practice.ipynb) |
| 11 | [비밀 분산](https://github.com/JimProKing/secret_sharing_study) | 비밀을 여러 조각으로 나눠, 정해진 수만큼 모여야만 복원되게 한다. 직선과 포물선으로 직접 나누고 합친다. | [실습지](https://claude.ai/artifact/2Gsq1D7J4gWaA1thDfQ8yz) · [노트북](https://colab.research.google.com/github/JimProKing/secret_sharing_study/blob/main/practice.ipynb) |
| 12 | [보안 전송: TLS와 래칫](https://github.com/JimProKing/tls_and_ratchet_study) | 키 교환에 서명을 붙여 중간자를 막고, 세션 키를 만든 뒤, 메시지마다 키를 전진시키는 래칫을 돌린다. | [실습지](https://claude.ai/artifact/A6VGqrCA96PiQef6uw2dRM) · [노트북](https://colab.research.google.com/github/JimProKing/tls_and_ratchet_study/blob/main/practice.ipynb) |
| 13 | [사용자 인증과 OTP](https://github.com/JimProKing/otp_and_auth_study) | 비밀 키와 카운터에서 일회용 코드를 손으로 계산하고, 시각 기반 코드와 허용 창, OTP가 막지 못하는 공격을 확인한다. | [실습지](https://claude.ai/artifact/3vBSiPdRE4tqgCKYjr55T4) · [노트북](https://colab.research.google.com/github/JimProKing/otp_and_auth_study/blob/main/practice.ipynb) |
| 14 | [머클 트리와 작업 증명](https://github.com/JimProKing/merkle_and_pow_study) | 거래 네 개를 해시 트리 하나로 묶고 포함 증명을 만든다. 그리고 조건에 맞는 논스를 손으로 찾아 채굴한다. | [실습지](https://claude.ai/artifact/YBcwxwTRtibmVBF4evUgLF) · [노트북](https://colab.research.google.com/github/JimProKing/merkle_and_pow_study/blob/main/practice.ipynb) |
| 15 | [사이드채널](https://github.com/JimProKing/side_channel_study) | 알고리즘은 그대로 두고 구현이 흘리는 정보로 비밀을 알아낸다. 비교 횟수로 PIN을 찾고, 연산 기록에서 지수를 읽는다. | [실습지](https://claude.ai/artifact/RgUzGKPwgaXA8CX3rFkUf3) · [노트북](https://colab.research.google.com/github/JimProKing/side_channel_study/blob/main/practice.ipynb) |
| 16 | [양자 내성과 해시 기반 서명](https://github.com/JimProKing/hash_based_signature_study) | 해시 함수 하나만으로 서명을 만든다. 비밀을 공개하는 것이 곧 서명이고, 그래서 한 번만 쓸 수 있다는 것을 직접 위조하며 확인한다. | [실습지](https://claude.ai/artifact/CxEthRW44FCwL5rFrvL2fT) · [노트북](https://colab.research.google.com/github/JimProKing/hash_based_signature_study/blob/main/practice.ipynb) |
| 17 | [동형 암호](https://github.com/JimProKing/homomorphic_study) | 암호문을 풀지 않고 그대로 곱하고 더한다. RSA의 곱셈 동형과 덧셈 동형 장난감으로 '보지 않고 계산하기'를 손으로 한다. | [실습지](https://claude.ai/artifact/NLnpc9xhLs5eBjTQaJ7gq3) · [노트북](https://colab.research.google.com/github/JimProKing/homomorphic_study/blob/main/practice.ipynb) |
| 01 | [해시 함수 기초](https://github.com/JimProKing/hashing_basics_study) | 체크섬이 왜 지문이 못 되는지 깨 보고, 8비트 장난감 해시 TH8을 손으로 끝까지 계산한다. | [실습지](https://claude.ai/artifact/7PsZTSxo76RTDjxCrsAqSE) · [노트북](https://colab.research.google.com/github/JimProKing/hashing_basics_study/blob/main/practice.ipynb) |
| 02 | [MAC과 HMAC](https://github.com/JimProKing/hmac_and_mac_study) | 해시에 키를 넣어 태그를 만든다. 잘못 만든 MAC은 길이 확장으로 직접 위조하고, HMAC으로 막는다. | [실습지](https://claude.ai/artifact/H8Abzva6B45Vit1BWG2baB) · [노트북](https://colab.research.google.com/github/JimProKing/hmac_and_mac_study/blob/main/practice.ipynb) |
| 03 | [대칭 암호화](https://github.com/JimProKing/symmetric_encryption_study) | XOR 암호에서 출발해 8비트 블록 암호를 손으로 돌리고, ECB·CBC·CTR 모드의 차이와 약점을 종이 위에서 확인한다. | [실습지](https://claude.ai/artifact/8FjsQuqYf9sL21oX76rrAg) · [노트북](https://colab.research.google.com/github/JimProKing/symmetric_encryption_study/blob/main/practice.ipynb) |
| 04 | [비대칭 암호화와 키 교환](https://github.com/JimProKing/asymmetric_encryption_study) | 두 자리 수의 거듭제곱 나머지만으로 디피-헬먼과 RSA를 끝까지 계산하고, 작은 수와 교과서 RSA가 왜 깨지는지 직접 깨 본다. | [실습지](https://claude.ai/artifact/KLGJtvPq1h1UbLsfCrosp4) · [노트북](https://colab.research.google.com/github/JimProKing/asymmetric_encryption_study/blob/main/practice.ipynb) |
| 05 | [비밀번호 해시](https://github.com/JimProKing/password_hashing_study) | 비밀번호를 해시로 저장할 때 무엇이 새는지 보고, 솔트와 반복으로 사전 공격을 비싸게 만든다. | [실습지](https://claude.ai/artifact/RnewtGjAD1Cx9t4yMn6H6t) · [노트북](https://colab.research.google.com/github/JimProKing/password_hashing_study/blob/main/practice.ipynb) |
| 06 | [인증 암호화 (AEAD)](https://github.com/JimProKing/authenticated_encryption_study) | 암호화만 한 메시지를 조작해 뜻을 뒤집고, 암호문에 MAC을 붙여 같은 조작이 거부되게 만든다. | [실습지](https://claude.ai/artifact/THuFKSW1QypyYakDmdEuyN) · [노트북](https://colab.research.google.com/github/JimProKing/authenticated_encryption_study/blob/main/practice.ipynb) |
| 07 | [하이브리드 암호화](https://github.com/JimProKing/hybrid_encryption_study) | 비대칭 연산으로는 짧은 비밀만 합의하고, 본문은 그 비밀에서 뽑은 대칭 키로 암호화한다. | [실습지](https://claude.ai/artifact/A9ijRQwEE3mxHHCCVqnQr3) · [노트북](https://colab.research.google.com/github/JimProKing/hybrid_encryption_study/blob/main/practice.ipynb) |
| 08 | [디지털 서명](https://github.com/JimProKing/digital_signatures_study) | 해시한 뒤 개인 키로 서명하고 공개 키로 검증한다. 메시지 변조가 걸러지는 것과, 해시 없는 서명이 위조되는 것을 확인한다. | [실습지](https://claude.ai/artifact/TLcSTdns1eFgKZkqkVkAVC) · [노트북](https://colab.research.google.com/github/JimProKing/digital_signatures_study/blob/main/practice.ipynb) |
| 09 | [영지식 증명과 슈노어 서명](https://github.com/JimProKing/schnorr_zkp_study) | 약속, 질문, 응답 세 단계로 비밀을 아는 것을 증명한다. 순서를 어기거나 난수를 재사용하면 무너지는 것을 직접 확인하고, 서명으로 바꾼다. | [실습지](https://claude.ai/artifact/C2rZuQNsij1DrV9vK7NM21) · [노트북](https://colab.research.google.com/github/JimProKing/schnorr_zkp_study/blob/main/practice.ipynb) |

---

## 링크

- **사이트**: <https://jimproking.github.io/crypto-object-dictionary/>
- **블로그**: [디지털서당](https://jimmy1592.tistory.com/) · **유튜브**: [디지털서당](https://www.youtube.com/@%EB%94%94%EC%A7%80%ED%84%B8%EC%84%9C%EB%8B%B9-666)

자료가 도움이 되었다면 이 저장소에 스타(⭐) 하나를 남겨 주세요. 다음 작업을 이어 가는 데 큰 힘이 됩니다.
