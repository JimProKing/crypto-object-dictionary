# 데이터 형식 · 쓰는 규칙

`data/*.js` 파일 하나가 객체 여러 개를 `LAB.add({...})` 로 등록한다.

```js
LAB.add({
  id: "hash",              // 영문 소문자-하이픈. 아래 '객체 목록'의 id 를 그대로 쓴다
  g: "hash",               // 그룹 id (core.js 의 LAB.groups)
  name: "해시 함수",         // 화면에 보이는 이름 (짧게)
  en: "SHA-256 · hashlib", // 소스코드에서 만나는 영문 이름
  one: "아무 길이 입력 → 고정 길이 지문.",   // 한 줄 정의 (40자 안팎, 70자 이하)
  needs: ["bytes"],        // 먼저 알아야 하는 객체 id (없으면 [])
  mods: [                  // 모듈 = 개념 하나. 한 객체에 5~8개
    {
      id: "fixed-length",  // 객체 안에서 유일
      t: "입력이 1글자든 1GB든 지문은 32바이트",   // 제목. 그 자체가 결론이 되게
      key: "한 문장 핵심.",                       // 최대 2문장
      ex: `
CAT   →  TH8  →  B2      # 장난감 해시, 1바이트 지문`,   // 직관 예시 (등폭 글자, 여러 줄 가능)
      fig: "...",                                  // (선택) 그림 HTML/SVG
      code: [                                      // [코드, 해설] 쌍
        [String.raw`import hashlib`, "해시 함수 모음(표준 라이브러리)"],
        [String.raw`hashlib.sha256(b"CAT").digest_size`, "→ `32`  바이트. 256비트"],
      ],
      trap: "흔한 착각 한 줄.",                     // (선택)
    },
  ],
});
```

## 글 규칙 (가장 중요)

1. **설명하지 말고 보여 준다.** 정의 문장 대신 작은 숫자 예시. `5^6 mod 23 = 8` 한 줄이 문단 하나를 이긴다.
2. **모듈 하나 = 개념 하나.** 두 가지를 말하고 싶으면 모듈을 둘로 쪼갠다. 화면 하나에 다 들어와야 한다.
3. `key` 는 **최대 2문장**(130자 이하), `trap` 은 1문장(120자 이하). 접속사·배경 설명·역사·"~에 대해 알아보자" 금지.
4. 예시 숫자는 **암산이 되는 크기**로. 손계산 실습(`객체별/`)과 같은 장난감을 쓴다(아래 '공통 장난감').
5. 코드는 **모듈당 3~10줄**. 실제 소스코드에서 만나는 모양 그대로. 실행 출력은 해설에 `→ 값` 으로 적는다.
6. 해설은 **줄마다 한 구절**(90자 이하). 파이썬 문법이 헷갈릴 만한 곳(`b"..."`, `.hex()`, `int.from_bytes`, 슬라이싱, `pow(b, e, m)`, `^`, 튜플 풀기, 컴프리헨션, `with`, `try/except`)은 그 문법이 무슨 뜻인지도 한 구절로.
   "이 줄은 ~를 합니다" 같은 말투 금지. `"16바이트를 32글자 16진수로"` 처럼 끊는다.
7. 크기가 바뀌는 줄에는 해설에 **바이트 수 변화**를 적는다: `5바이트 → 32바이트`.
8. 문체: 한국어 평서문 반말체("~다"). 이모지 금지.
9. 공격 모듈은 "깨 보기"다. 실제 서비스가 아니라 자기가 만든 값만 공격한다.

## 코드 규칙 (실행 검사가 있다)

- 언어는 파이썬 3.10+. 쓰는 것은 표준 라이브러리(`hashlib`, `hmac`, `secrets`, `os`, `struct`, `random`, `time`)와 **`cryptography`** 패키지(44 이상)뿐이다. `pycryptodome` 등 다른 패키지 금지.
- **한 객체의 모듈 코드를 위에서 아래로 이어 붙이면 그대로 돌아가는 스크립트 하나**가 되어야 한다. `node tools/verify.js` 가 실제로 돌려 본다.
  - 앞 모듈에서 만든 이름은 뒤 모듈에서 써도 된다. **다른 객체**의 이름은 못 쓴다(필요하면 그 모듈에서 다시 만든다).
  - `import` 는 그 이름을 처음 쓰는 모듈에 둔다.
  - 표현식 한 줄(`h.hex()`)도 된다. 스크립트에서는 출력이 안 될 뿐 에러는 아니다.
  - 일부러 실패하는 장면(`InvalidTag`, `InvalidSignature`)은 `try/except` 로 받아 보여 준다. 예외가 밖으로 나가면 검사 실패다.
- 해설의 `→ 값` 은 **실제로 돌려서 나온 값**만 적는다. 난수가 섞인 값은 `→ 매번 다른 16바이트` 처럼 적는다. 긴 16진수는 앞 8~16글자 뒤에 `…` 를 붙여 줄인다.
- 결과를 못 박고 싶은 줄은 `assert` 를 써도 된다(검사가 잡아 준다).
- 실행이 1초를 넘기지 않게 한다(반복 횟수, 키 크기를 작게).

## 표기

- 글 필드(`one, t, key, trap, 해설`): `` `코드` ``, `**굵게**`, `==형광펜==`, `!!빨간펜!!`
- `ex`: 줄 끝에 공백 2칸 + `#` 을 쓰면 뒤는 흐린 주석이 된다. `→` 는 자동 강조. 한 줄 78자, 14줄 이하.
- 코드 문자열은 `String.raw\`...\`` 로 쓴다(백슬래시 그대로). 코드 안에 백틱과 `${` 는 쓰지 않는다. 코드 한 줄 76자 이하, 탭 금지.
- 글 필드는 큰따옴표 문자열로 쓴다. `ex` 만 백틱 템플릿 문자열(여러 줄).
- `fig` 도우미: `M(배열, {hi:[[행,열]], cap:"…", cls:"a|b|c|d"})` 숫자 격자, `ROW(a, "→", b)` 가로 나열.
  그 밖의 그림은 작은 인라인 SVG 로 직접 쓴다(viewBox 폭 640 이하, 글자색은 `currentColor`).

## 공통 장난감 (손계산 실습과 같은 값)

| 이름 | 무엇의 축소판 | 값 |
|---|---|---|
| TH8 | SHA-256 | 상태 8비트, h0 = `5A`, 블록마다 `h ← 섞기(S(섞기(S(h⊕m)))) ⊕ h`, 마지막 블록은 길이. `CAT` → 지문 |
| HMAC-TH8 | HMAC-SHA256 | 키 8비트, 태그 8비트 |
| TB8 | AES | 블록 8비트, 키 8비트, 2라운드 |
| S-box | PRESENT 4비트 S-box | `C 5 6 B 9 0 A D 3 E F 8 4 7 1 2` |
| DH | 유한체 디피-헬먼 | p = 23, g = 5 |
| RSA | 교과서 RSA | p = 3, q = 11, n = 33, φ = 20, e = 3, d = 7 |
| 슈노어 군 | 소수 위수 부분군 | p = 23, q = 11, g = 2 |

정확한 값과 절차는 `객체별/NN_*/guide.md` 를 따른다(이 레포 바깥, 원본 폴더).

## 객체 목록 (id 고정)

| 파일 | 그룹 | id | 이름 | needs |
|---|---|---|---|---|
| a-base | base | `bytes` | 바이트와 16진수 | – |
| a-base | base | `xor` | XOR | bytes |
| a-base | base | `modular` | 나머지 연산 | – |
| b-hash | hash | `hash` | 해시 함수 | bytes |
| b-hash | hash | `mac` | MAC · HMAC | hash |
| b-hash | hash | `password-hash` | 비밀번호 해시 | hash |
| c-sym | sym | `block-cipher` | 블록 암호 AES | xor |
| c-sym | sym | `cipher-mode` | 운영 모드 | block-cipher |
| c-sym | sym | `aead` | 인증 암호화 | cipher-mode, mac |
| d-pubkey | pubkey | `dh` | 디피-헬먼 | modular |
| d-pubkey | pubkey | `ecdh` | 타원곡선 키 교환 | dh |
| d-pubkey | pubkey | `rsa` | RSA | modular |
| d-pubkey | pubkey | `hybrid` | 하이브리드 암호화 | ecdh, kdf, aead |
| e-sign | sign | `signature` | 디지털 서명 | hash, rsa |
| e-sign | sign | `schnorr` | 슈노어 · 영지식 증명 | modular, signature |
| f-key | key | `randomness` | 난수 | – |
| f-key | key | `kdf` | 키 파생 | mac |
| f-key | key | `secret-sharing` | 비밀 분산 | modular |
| g-proto | proto | `tls` | TLS | ecdh, signature, kdf, aead |
| g-proto | proto | `ratchet` | 래칫 · 종단 간 암호화 | kdf, ecdh |
| g-proto | proto | `otp` | OTP | mac |
| h-chain | chain | `merkle` | 머클 트리 | hash |
| h-chain | chain | `pow` | 작업 증명 | hash |
| i-edge | edge | `side-channel` | 사이드채널 | mac |
| i-edge | edge | `hash-signature` | 해시 기반 서명 | hash, signature |
| i-edge | edge | `homomorphic` | 동형 암호 | rsa |

## 검사

```
node tools/check.js      형식 · 길이 · needs
node tools/verify.js     객체마다 코드를 이어 붙여 실제로 돌린다
```
