# 암호학 객체 사전

**만들고, 깨고, 고친다.** 《리얼월드 암호학》을 코드에서 만나는 객체 26개로 나누고, 장난감 암호를 손으로 계산하며 직접 깨 보는 사전.

[![암호학 객체 사전](docs/img/hero.png)](https://jimproking.github.io/crypto-object-dictionary/)

- **바로 보기**: <https://jimproking.github.io/crypto-object-dictionary/>
- 설치나 로그인 없이 브라우저에서 바로 열린다. 저장소를 내려받아 `index.html`을 열면 오프라인에서도 된다.

---

## 암호는 쓰는 법보다 잘못 쓰는 법이 중요하다

암호 라이브러리는 대부분 한 줄이면 쓸 수 있다.

```python
AESGCM(key).encrypt(nonce, plaintext, associated_data)
```

실제 사고는 이 한 줄을 **틀리게** 써서 난다. 논스를 한 번 더 쓰거나, 태그를 `==`로 비교하거나, 비밀번호를 SHA-256으로 저장하거나, 키 교환 결과를 그대로 키로 쓴다. 알고리즘은 멀쩡한데 시스템이 깨진다.

그래서 이 사전은 정의보다 **실패**에서 출발한다. 아래 질문 하나하나가 사이트의 모듈 하나이고, 제목이 곧 답이다.

| 이런 게 궁금했다면 | 답 (모듈 제목) |
| --- | --- |
| AES-GCM에서 논스를 두 번 쓰면? | [같은 키로 논스를 재사용하면 평문이 샌다](https://jimproking.github.io/crypto-object-dictionary/lab.html#aead--nonce-reuse) |
| `sha256(key + msg)`로 MAC을 만들면 안 되나? | [해시(키 ‖ 메시지)는 태그에서 이어 달려 위조된다](https://jimproking.github.io/crypto-object-dictionary/lab.html#mac--length-extension) |
| 태그는 그냥 `==`로 비교하면 되지 않나? | [태그 비교는 `==` 가 아니라 `compare_digest` 로 한다](https://jimproking.github.io/crypto-object-dictionary/lab.html#mac--constant-time) |
| 솔트를 쳤으니 SHA-256으로 저장해도 되지? | [솔트가 있어도 빠른 해시는 한 사람씩 금방 풀린다](https://jimproking.github.io/crypto-object-dictionary/lab.html#password-hash--fast-is-bad) |
| ECB가 왜 나쁘다는 거지? | [ECB 는 같은 평문 블록을 같은 암호문 블록으로 만든다](https://jimproking.github.io/crypto-object-dictionary/lab.html#cipher-mode--ecb) |
| 암호화했으면 변조도 막힌 거 아닌가? | [CBC 는 IV 를 고쳐 평문을 키 없이 바꿀 수 있다](https://jimproking.github.io/crypto-object-dictionary/lab.html#cipher-mode--cbc-flip) |
| X25519 공유 비밀을 바로 AES 키로 쓰면? | [공유 비밀은 키가 아니라 키의 재료다](https://jimproking.github.io/crypto-object-dictionary/lab.html#ecdh--hkdf) |
| 키 교환만 하면 안전한가? | [공개 키를 바꿔치기하면 Mallory 가 양쪽 비밀을 다 안다](https://jimproking.github.io/crypto-object-dictionary/lab.html#ecdh--mitm) |
| 교과서 RSA는 뭐가 문제지? | [교과서 RSA 는 같은 평문이 늘 같은 암호문이라 추측이 확인된다](https://jimproking.github.io/crypto-object-dictionary/lab.html#rsa--deterministic) |
| 서명할 때 왜 해시부터 하지? | [해시 없이 서명하면 서명부터 골라 위조한다](https://jimproking.github.io/crypto-object-dictionary/lab.html#signature--forgery) |
| 서명 난수 `k`를 재사용하면? | [같은 k 로 두 번 답하면 비밀 x 가 풀린다](https://jimproking.github.io/crypto-object-dictionary/lab.html#schnorr--nonce-reuse) |
| 토큰을 `random`으로 만들면? | [현재 시각을 시드로 쓰면 다음 토큰이 예측된다](https://jimproking.github.io/crypto-object-dictionary/lab.html#randomness--time-seed) |
| OTP를 쓰면 피싱도 막히나? | [OTP 는 실시간 피싱 중계와 서버 유출을 못 막는다](https://jimproking.github.io/crypto-object-dictionary/lab.html#otp--limits) |

---

## 만들고 → 깨고 → 고친다

객체 하나는 대개 세 박자로 흐른다. 정상 사용자가 되어 **만들고**, 공격자가 되어 **깨고**, 고친 뒤 같은 공격을 다시 해서 **막힌 것을 확인**한다. 손계산 실습지의 공정 표시(`[직접 조작]` `[공격자 역할]` `[방어 확인]`)와 같은 흐름이다.

사이트에서 직접 해 보는 공격은 이렇다. 전부 자기가 만든 키와 데이터에만 한다.

| 공격 | 무엇이 새나 | 막는 법 | 모듈 |
| --- | --- | --- | --- |
| XOR 키 재사용 | 두 평문의 XOR | 키(논스)를 한 번만 | [xor](https://jimproking.github.io/crypto-object-dictionary/lab.html#xor--key-reuse) |
| 체크섬 충돌 | `CAT`과 `ACT`가 같은 지문 | 진짜 해시 함수 | [xor](https://jimproking.github.io/crypto-object-dictionary/lab.html#xor--checksum) |
| 길이 확장 | 키 없이 MAC 위조 | HMAC | [mac](https://jimproking.github.io/crypto-object-dictionary/lab.html#mac--length-extension) |
| 사전 공격 | 흔한 비밀번호 전부 | 솔트 + 느린 KDF (scrypt, Argon2id) | [password-hash](https://jimproking.github.io/crypto-object-dictionary/lab.html#password-hash--table) |
| ECB 패턴 | 같은 블록이 같은 암호문 | CBC·CTR, 결국 AEAD | [cipher-mode](https://jimproking.github.io/crypto-object-dictionary/lab.html#cipher-mode--ecb) |
| CBC 비트 뒤집기 | IV만 고쳐 평문 `L`을 `M`으로 | 암호문에 MAC (encrypt-then-MAC) | [cipher-mode](https://jimproking.github.io/crypto-object-dictionary/lab.html#cipher-mode--cbc-flip) |
| 논스 재사용 | 평문 관계 + GCM 인증 키 | 논스를 절대 재사용하지 않는다 | [aead](https://jimproking.github.io/crypto-object-dictionary/lab.html#aead--nonce-reuse) |
| 작은 p 도청 | DH 비밀 지수 | 2048비트 이상 군, 또는 X25519 | [dh](https://jimproking.github.io/crypto-object-dictionary/lab.html#dh--eve) |
| 중간자 | 양쪽 세션 키 | 공개 키에 서명 (TLS) | [ecdh](https://jimproking.github.io/crypto-object-dictionary/lab.html#ecdh--mitm) |
| 교과서 RSA 가단성 | 평문을 두 배로 조작 | OAEP | [rsa](https://jimproking.github.io/crypto-object-dictionary/lab.html#rsa--malleable) |
| n 소인수분해 | 개인 키 통째로 | 2048비트 이상 n | [rsa](https://jimproking.github.io/crypto-object-dictionary/lab.html#rsa--factor) |
| 서명 난수 재사용 | 서명 개인 키 | 결정적 논스 (Ed25519) | [schnorr](https://jimproking.github.io/crypto-object-dictionary/lab.html#schnorr--nonce-reuse) |
| 난수 생성기 예측 | 다음 토큰 | `secrets`, `os.urandom` | [randomness](https://jimproking.github.io/crypto-object-dictionary/lab.html#randomness--recover) |
| 일찍 멈추는 비교 | PIN · 태그가 한 자리씩 | 상수 시간 비교 | [side-channel](https://jimproking.github.io/crypto-object-dictionary/lab.html#side-channel--digit-by-digit) |
| 램포트 키 두 번 쓰기 | 서명 안 한 메시지 위조 | 키는 한 번만, 머클 트리로 묶기 | [hash-signature](https://jimproking.github.io/crypto-object-dictionary/lab.html#hash-signature--forge) |
| 머클 잎·노드 혼동 | 가짜 포함 증명 | 잎 `00`, 노드 `01` 접두사 | [merkle](https://jimproking.github.io/crypto-object-dictionary/lab.html#merkle--domain-sep) |

---

## 손으로 계산되면 손으로 깨진다

진짜 SHA-256이나 AES는 손으로 계산할 수 없다. 그래서 구조는 그대로 두고 크기만 줄인 장난감을 쓴다. 사이트의 숫자 예시와 [손계산 실습지 17개](#손계산-실습-17개)가 같은 장난감을 쓰므로, 종이에서 구한 값이 화면의 값과 그대로 맞는다.

| 장난감 | 무엇의 축소판 | 크기 | 손으로 해 보는 것 |
| --- | --- | --- | --- |
| TH8 | SHA-256 (머클-담고르 구조) | 상태 8비트, 2라운드 | `CAT`의 지문 계산, 길이 확장 위조, 머클 루트 |
| TB8 | AES (SP 네트워크) | 블록 8비트, 키 8비트 | 라운드 키, 암호화·복호화, ECB·CBC·CTR |
| S-box | 경량 암호 PRESENT의 실제 4비트 S-box | 16칸 | TH8과 TB8의 치환 |
| DH | 유한체 디피-헬먼 | p = 23, g = 5 | 공유 비밀 2, 도청, 중간자 |
| RSA | 교과서 RSA | n = 33, e = 3, d = 7 | 암호화, 서명, 가단성, 소인수분해 |
| 슈노어 군 | 소수 위수 부분군 | p = 23, q = 11, g = 2 | 영지식 증명, 난수 재사용으로 키 복구 |

예를 들어 디피-헬먼은 이 세 줄이 전부다.

```
p = 23, g = 5
Alice: 비밀 6   →  5^6  mod 23 = 8    공개
Bob:   비밀 15  →  5^15 mod 23 = 19   공개
Alice: 19^6 mod 23 = 2   Bob: 8^15 mod 23 = 2     ← 2는 통로를 지난 적이 없다
```

그리고 p가 23이면 도청자도 22칸만 뒤지면 된다. 손으로 계산되는 크기는 손으로 깨지는 크기다. 그것을 직접 확인하는 것이 장난감을 쓰는 이유다.

---

## TLS 연결 하나를 열어 보면

객체는 따로 노는 부품이 아니다. HTTPS 연결 하나에는 이 사전의 객체가 거의 다 들어 있다. 마인드맵의 '흐름' 보기는 이 조립 관계를 아래에서 위로 쌓아 보여 준다.

```
클라이언트 ── 임시 공개 키 ──▶ 서버                      ecdh       (타원곡선 키 교환)
          ◀─ 임시 공개 키 + 대화 기록에 서명 ──         signature  (디지털 서명)
양쪽:  공유 비밀 + 대화 기록 ─HKDF─▶ 세션 키              kdf        (키 파생)
이후:  레코드마다 AES-GCM, 레코드 번호가 논스             aead       (인증 암호화)
그 아래: 해시 · HMAC · 나머지 연산 · 난수                hash, mac, modular, randomness
```

사이트의 [TLS 객체](https://jimproking.github.io/crypto-object-dictionary/lab.html#tls)는 이 핸드셰이크를 X25519 · Ed25519 · HKDF · AESGCM으로 직접 조립한다. 그리고 서명이 빠지면 중간자가 어떻게 끼어드는지 보여 준다. 실전에서는 직접 짜지 않고 `ssl.create_default_context()`를 쓴다는 것으로 끝난다.

---

## 실제 모듈

모든 모듈은 같은 순서다. **제목(결론) → 핵심 한 줄 → 손계산 숫자 → 실제 코드와 줄별 해설 → 착각 주의.**

### 같은 키로 논스를 재사용하면 평문이 샌다

AES-GCM의 암호화 부분은 CTR이다. 논스가 같으면 키 스트림이 같고, 두 암호문을 XOR하면 키가 지워져 평문끼리의 XOR이 남는다.

```
논스 A 로 NO  4E 4F  →  79 0F      키 스트림 37 40
논스 A 로 HI  48 49  →  7F 09      같은 키 스트림
79 0F ⊕ 7F 09 = 06 06 = NO ⊕ HI    키 없이 평문 관계
```

![논스 재사용](docs/img/f2.png)

### HMAC은 키를 안쪽과 바깥쪽에 두 번 넣는다

`hmac.new(key, msg, "sha256")` 한 줄 안에서 일어나는 일을 TH8로 펼친다. 바깥 해시가 안쪽 상태를 덮기 때문에, `해시(키 ‖ 메시지)`에서 통하던 길이 확장 위조가 HMAC에서는 빗나간다. 코드 칸에서는 같은 구조를 SHA-256으로 직접 조립해 `hmac.new`의 결과와 맞춰 본다.

![HMAC](docs/img/f3.png)

### 보낸 적 없는 비밀을 둘이 똑같이 갖는다

![디피-헬먼](docs/img/f1.png)

---

## 코드는 실제로 돌아간다

암호 코드에서 "대충 이런 모양"은 위험하다. 인자 순서 하나, 패딩 하나가 틀리면 그대로 취약점이 된다. 그래서 이 사전의 코드는 전부 실행 검사를 거친다.

- 코드는 표준 라이브러리(`hashlib`, `hmac`, `secrets`)와 [`cryptography`](https://cryptography.io/) 패키지로 쓴 실제 코드다. 장난감 알고리즘도 파이썬으로 구현해 손계산 값과 맞춘다.
- 한 객체의 코드를 위에서 아래로 이어 붙이면 스크립트 하나가 된다. **푸시할 때마다 GitHub Actions가 26개 객체의 스크립트를 전부 실행하고**, 하나라도 실패하면 배포하지 않는다.
- 해설의 `→ 값`은 실행해서 나온 값이다. 매번 바뀌는 값(키, 논스, 서명)은 "매번 다른 …"이라고 적었다.
- 표준 문서의 테스트 벡터를 코드가 그대로 재현한다.

| 표준 | 확인하는 값 | 모듈 |
| --- | --- | --- |
| FIPS-197 | AES-128 블록 하나 → `69c4e0d8…` | [block-cipher](https://jimproking.github.io/crypto-object-dictionary/lab.html#block-cipher--aes) |
| RFC 7748 | X25519 공개 키 `8520f009…` | [ecdh](https://jimproking.github.io/crypto-object-dictionary/lab.html#ecdh--point-mult) |
| RFC 5869 | HKDF 테스트 1의 PRK `07770936…` | [kdf](https://jimproking.github.io/crypto-object-dictionary/lab.html#kdf--extract) |
| RFC 4226 | HOTP 카운터 0 → `755224` | [otp](https://jimproking.github.io/crypto-object-dictionary/lab.html#otp--truncate) |
| RFC 6238 | TOTP T = 59 → `94287082` | [otp](https://jimproking.github.io/crypto-object-dictionary/lab.html#otp--totp) |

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
| 구현과 그다음 | 3 | 20 | 사이드채널 · 해시 기반 서명(양자 내성) · 동형 암호 |

---

## 화면

| 화면 | 하는 일 |
| --- | --- |
| [손계산](https://jimproking.github.io/crypto-object-dictionary/showcase.html) | 실습지 17개를 공정 그림 127장으로 잘라 객체마다 붙였다. 실습지는 브라우저에서 빈칸에 쓰면 바로 채점되고, 인쇄하면 A4 실습지가 된다. |
| [마인드맵](https://jimproking.github.io/crypto-object-dictionary/mindmap.html) | 객체를 누르면 **먼저 알아야 할 것**과 **이걸 알면 열리는 것**이 선으로 이어진다. '흐름' 보기는 바이트에서 TLS까지 쌓아 올린다. |
| [실습설명서](https://jimproking.github.io/crypto-object-dictionary/lab.html) | 모듈 181개. `F`는 한 장씩 넘기는 촬영 모드, `/`는 함수 이름이나 개념 찾기(`nonce`, `compare_digest`, `OAEP`). |

![손계산](docs/img/spread.png)

![마인드맵](docs/img/map.png)

---

## 참고할 점

- **장난감은 장난감이다.** TH8, TB8, n = 33 RSA는 구조를 보여 주려고 일부러 깨지게 만든 것이다. 실제 코드에는 코드 칸의 라이브러리를 쓰고, 암호 알고리즘을 직접 구현하지 않는다.
- 공격 모듈은 학습용으로, 자기가 만든 키와 데이터에만 한다.
- 손계산 실습지를 만들고, 내용을 객체 단위로 구조화해 웹 화면으로 구현하는 과정에는 Claude Code를 함께 활용했다.
- 코드는 실행 검사를 거치지만, 설명이나 권장값(반복 횟수, 메모리 크기 등)에 오류가 남아 있을 수 있다. 틀린 곳은 [이슈](https://github.com/JimProKing/crypto-object-dictionary/issues)로 알려 주면 반영하겠다.

### 저장소 구조

```
index.html · showcase.html · mindmap.html · lab.html   화면 넷
assets/          공통 엔진(core.js) · 스타일 · 데이터 목록(load.js) · 실습지 목록(sheets.js)
data/            객체 데이터 9개 파일. 형식과 글 규칙은 data/FORMAT.md
sheets/          손계산 실습지 공정 그림 (실습 번호별)
tools/check.js         데이터 형식 검사      node tools/check.js
tools/verify.js        코드 실행 검사        node tools/verify.js        (pip install cryptography)
tools/layout_audit.py  화면 깨짐 검사        python tools/layout_audit.py (pip install playwright)
tools/make_sheets.py   실습지 그림과 sheets.js 를 원본 폴더에서 다시 만든다
```

`main`에 푸시하면 GitHub Actions가 형식 검사와 코드 실행 검사를 거쳐 Pages에 올린다.

### 손계산 실습 17개

| 번호 | 실습 | 손으로 하는 것 | 바로 열기 |
| :-: | --- | --- | --- |
| 01 | [해시 함수 기초](https://github.com/JimProKing/hashing_basics_study) | 체크섬이 왜 지문이 못 되는지 깨 보고, 8비트 장난감 해시 TH8을 손으로 끝까지 계산한다. | [실습지](https://claude.ai/artifact/7PsZTSxo76RTDjxCrsAqSE) · [노트북](https://colab.research.google.com/github/JimProKing/hashing_basics_study/blob/main/practice.ipynb) |
| 02 | [MAC과 HMAC](https://github.com/JimProKing/hmac_and_mac_study) | 해시에 키를 넣어 태그를 만든다. 잘못 만든 MAC은 길이 확장으로 직접 위조하고, HMAC으로 막는다. | [실습지](https://claude.ai/artifact/H8Abzva6B45Vit1BWG2baB) · [노트북](https://colab.research.google.com/github/JimProKing/hmac_and_mac_study/blob/main/practice.ipynb) |
| 03 | [대칭 암호화](https://github.com/JimProKing/symmetric_encryption_study) | XOR 암호에서 출발해 8비트 블록 암호를 손으로 돌리고, ECB·CBC·CTR 모드의 차이와 약점을 종이 위에서 확인한다. | [실습지](https://claude.ai/artifact/8FjsQuqYf9sL21oX76rrAg) · [노트북](https://colab.research.google.com/github/JimProKing/symmetric_encryption_study/blob/main/practice.ipynb) |
| 04 | [비대칭 암호화와 키 교환](https://github.com/JimProKing/asymmetric_encryption_study) | 두 자리 수의 거듭제곱 나머지만으로 디피-헬먼과 RSA를 끝까지 계산하고, 작은 수와 교과서 RSA가 왜 깨지는지 직접 깨 본다. | [실습지](https://claude.ai/artifact/KLGJtvPq1h1UbLsfCrosp4) · [노트북](https://colab.research.google.com/github/JimProKing/asymmetric_encryption_study/blob/main/practice.ipynb) |
| 05 | [비밀번호 해시](https://github.com/JimProKing/password_hashing_study) | 비밀번호를 해시로 저장할 때 무엇이 새는지 보고, 솔트와 반복으로 사전 공격을 비싸게 만든다. | [실습지](https://claude.ai/artifact/RnewtGjAD1Cx9t4yMn6H6t) · [노트북](https://colab.research.google.com/github/JimProKing/password_hashing_study/blob/main/practice.ipynb) |
| 06 | [인증 암호화 (AEAD)](https://github.com/JimProKing/authenticated_encryption_study) | 암호화만 한 메시지를 조작해 뜻을 뒤집고, 암호문에 MAC을 붙여 같은 조작이 거부되게 만든다. | [실습지](https://claude.ai/artifact/THuFKSW1QypyYakDmdEuyN) · [노트북](https://colab.research.google.com/github/JimProKing/authenticated_encryption_study/blob/main/practice.ipynb) |
| 07 | [하이브리드 암호화](https://github.com/JimProKing/hybrid_encryption_study) | 비대칭 연산으로는 짧은 비밀만 합의하고, 본문은 그 비밀에서 뽑은 대칭 키로 암호화한다. | [실습지](https://claude.ai/artifact/A9ijRQwEE3mxHHCCVqnQr3) · [노트북](https://colab.research.google.com/github/JimProKing/hybrid_encryption_study/blob/main/practice.ipynb) |
| 08 | [디지털 서명](https://github.com/JimProKing/digital_signatures_study) | 해시한 뒤 개인 키로 서명하고 공개 키로 검증한다. 메시지 변조가 걸러지는 것과, 해시 없는 서명이 위조되는 것을 확인한다. | [실습지](https://claude.ai/artifact/TLcSTdns1eFgKZkqkVkAVC) · [노트북](https://colab.research.google.com/github/JimProKing/digital_signatures_study/blob/main/practice.ipynb) |
| 09 | [영지식 증명과 슈노어 서명](https://github.com/JimProKing/schnorr_zkp_study) | 약속, 질문, 응답 세 단계로 비밀을 아는 것을 증명한다. 순서를 어기거나 난수를 재사용하면 무너지는 것을 직접 확인하고, 서명으로 바꾼다. | [실습지](https://claude.ai/artifact/C2rZuQNsij1DrV9vK7NM21) · [노트북](https://colab.research.google.com/github/JimProKing/schnorr_zkp_study/blob/main/practice.ipynb) |
| 10 | [무작위성과 키 파생](https://github.com/JimProKing/randomness_and_kdf_study) | 흔한 난수 생성기의 다음 출력을 맞히고 상수까지 복구한다. 그리고 비밀 하나에서 용도별 키를 뽑아낸다. | [실습지](https://claude.ai/artifact/6bxqTYHctC5AhUdK353ck6) · [노트북](https://colab.research.google.com/github/JimProKing/randomness_and_kdf_study/blob/main/practice.ipynb) |
| 11 | [비밀 분산](https://github.com/JimProKing/secret_sharing_study) | 비밀을 여러 조각으로 나눠, 정해진 수만큼 모여야만 복원되게 한다. 직선과 포물선으로 직접 나누고 합친다. | [실습지](https://claude.ai/artifact/2Gsq1D7J4gWaA1thDfQ8yz) · [노트북](https://colab.research.google.com/github/JimProKing/secret_sharing_study/blob/main/practice.ipynb) |
| 12 | [보안 전송: TLS와 래칫](https://github.com/JimProKing/tls_and_ratchet_study) | 키 교환에 서명을 붙여 중간자를 막고, 세션 키를 만든 뒤, 메시지마다 키를 전진시키는 래칫을 돌린다. | [실습지](https://claude.ai/artifact/A6VGqrCA96PiQef6uw2dRM) · [노트북](https://colab.research.google.com/github/JimProKing/tls_and_ratchet_study/blob/main/practice.ipynb) |
| 13 | [사용자 인증과 OTP](https://github.com/JimProKing/otp_and_auth_study) | 비밀 키와 카운터에서 일회용 코드를 손으로 계산하고, 시각 기반 코드와 허용 창, OTP가 막지 못하는 공격을 확인한다. | [실습지](https://claude.ai/artifact/3vBSiPdRE4tqgCKYjr55T4) · [노트북](https://colab.research.google.com/github/JimProKing/otp_and_auth_study/blob/main/practice.ipynb) |
| 14 | [머클 트리와 작업 증명](https://github.com/JimProKing/merkle_and_pow_study) | 거래 네 개를 해시 트리 하나로 묶고 포함 증명을 만든다. 그리고 조건에 맞는 논스를 손으로 찾아 채굴한다. | [실습지](https://claude.ai/artifact/YBcwxwTRtibmVBF4evUgLF) · [노트북](https://colab.research.google.com/github/JimProKing/merkle_and_pow_study/blob/main/practice.ipynb) |
| 15 | [사이드채널](https://github.com/JimProKing/side_channel_study) | 알고리즘은 그대로 두고 구현이 흘리는 정보로 비밀을 알아낸다. 비교 횟수로 PIN을 찾고, 연산 기록에서 지수를 읽는다. | [실습지](https://claude.ai/artifact/RgUzGKPwgaXA8CX3rFkUf3) · [노트북](https://colab.research.google.com/github/JimProKing/side_channel_study/blob/main/practice.ipynb) |
| 16 | [양자 내성과 해시 기반 서명](https://github.com/JimProKing/hash_based_signature_study) | 해시 함수 하나만으로 서명을 만든다. 비밀을 공개하는 것이 곧 서명이고, 그래서 한 번만 쓸 수 있다는 것을 직접 위조하며 확인한다. | [실습지](https://claude.ai/artifact/CxEthRW44FCwL5rFrvL2fT) · [노트북](https://colab.research.google.com/github/JimProKing/hash_based_signature_study/blob/main/practice.ipynb) |
| 17 | [동형 암호](https://github.com/JimProKing/homomorphic_study) | 암호문을 풀지 않고 그대로 곱하고 더한다. RSA의 곱셈 동형과 덧셈 동형 장난감으로 '보지 않고 계산하기'를 손으로 한다. | [실습지](https://claude.ai/artifact/NLnpc9xhLs5eBjTQaJ7gq3) · [노트북](https://colab.research.google.com/github/JimProKing/homomorphic_study/blob/main/practice.ipynb) |

---

## 링크

- **사이트**: <https://jimproking.github.io/crypto-object-dictionary/>
- **블로그**: [디지털서당](https://jimmy1592.tistory.com/) · **유튜브**: [디지털서당](https://www.youtube.com/@%EB%94%94%EC%A7%80%ED%84%B8%EC%84%9C%EB%8B%B9-666)
- 같은 틀로 만든 다른 사전: [딥러닝 객체 사전](https://github.com/JimProKing/deep-learning-object-dictionary)

자료가 도움이 되었다면 이 저장소에 스타(⭐) 하나를 남겨 주세요. 다음 작업을 이어 가는 데 큰 힘이 됩니다.
