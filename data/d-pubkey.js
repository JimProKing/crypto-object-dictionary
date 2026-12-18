/* 그룹: 공개 키 — 디피-헬먼 · 타원곡선 키 교환 · RSA · 하이브리드 암호화 */

LAB.add({
  id: "dh", g: "pubkey", name: "디피-헬먼", en: "Diffie-Hellman · pow(g, a, p)",
  one: "도청되는 길 위에서 숫자를 섞어, 보낸 적 없는 같은 비밀을 둘이 갖는다.",
  needs: ["modular"],
  mods: [
    {
      id: "public-value", t: "공개 값 A = g^a mod p 는 보내도 된다",
      key: "p, g 는 모두가 안다. 각자 ==비밀 지수==로 공개 값을 만들어 도청되는 길로 그냥 보낸다.",
      ex: `
p = 23, g = 5                          # 모두 공개
Alice  a = 6   →  A = 5^6  mod 23 = 8
Bob    b = 15  →  B = 5^15 mod 23 = 19
길 위로 보내는 것:  8, 19                # 도청자도 본다`,
      code: [
        [String.raw`p, g = 23, 5`, "공개 파라미터. 튜플 풀기로 두 이름에 한 번에"],
        [String.raw`a, b = 6, 15`, "Alice, Bob 의 비밀 지수. 절대 안 보낸다"],
        [String.raw`A = pow(g, a, p)`, "`pow(밑, 지수, 법)` 은 g^a mod p. → `8`"],
        [String.raw`B = pow(g, b, p)`, "→ `19`"],
      ],
      trap: "8 은 비밀이 아니다. 비밀은 지수 6 이고, 공개 값은 누구에게 보여도 된다.",
    },
    {
      id: "shared-secret", t: "보낸 적 없는 비밀 2 를 둘이 똑같이 갖는다",
      key: "받은 공개 값을 ==자기 비밀로 한 번 더== 거듭제곱한다. (5^15)^6 = (5^6)^15 = 5^90 이라 둘이 같다.",
      ex: `
Alice:  B^a = 19^6 mod 23 = 2
Bob:    A^b = 8^15 mod 23 = 2
        둘 다 5^(6×15) = 5^90          # 지수 곱하는 순서만 다르다`,
      fig: "<svg viewBox='0 0 640 170' font-size='14' text-anchor='middle' fill='currentColor'>" +
        "<rect x='10' y='10' width='170' height='150' rx='8' fill='none' stroke='currentColor'/>" +
        "<rect x='460' y='10' width='170' height='150' rx='8' fill='none' stroke='currentColor'/>" +
        "<text x='95' y='36' font-weight='bold'>Alice</text><text x='95' y='66'>비밀 a = 6</text>" +
        "<text x='95' y='96'>A = 5^6 = 8</text><text x='95' y='140' font-weight='bold'>19^6 mod 23 = 2</text>" +
        "<text x='545' y='36' font-weight='bold'>Bob</text><text x='545' y='66'>비밀 b = 15</text>" +
        "<text x='545' y='96'>B = 5^15 = 19</text><text x='545' y='140' font-weight='bold'>8^15 mod 23 = 2</text>" +
        "<text x='320' y='30' opacity='.7'>공개 통로 (Eve 도 본다)</text>" +
        "<line x1='190' y1='78' x2='442' y2='78' stroke='currentColor'/><polygon points='451,78 441,73 441,83'/>" +
        "<text x='320' y='70'>A = 8</text>" +
        "<line x1='198' y1='112' x2='450' y2='112' stroke='currentColor'/><polygon points='189,112 199,107 199,117'/>" +
        "<text x='320' y='132'>B = 19</text>" +
        "<text x='320' y='160' opacity='.7'>2 는 한 번도 통로를 지나지 않았다</text></svg>",
      code: [
        [String.raw`s_alice = pow(B, a, p)`, "Alice 는 받은 B 와 자기 a 만 쓴다. → `2`"],
        [String.raw`s_bob = pow(A, b, p)`, "Bob 은 받은 A 와 자기 b. → `2`"],
        [String.raw`assert s_alice == s_bob == pow(g, a * b, p)`, "`x == y == z` 는 셋이 모두 같다는 뜻. 5^90 mod 23"],
      ],
      trap: "공유 비밀을 그대로 대칭 키로 쓰지 않는다. KDF 를 거쳐 키를 뽑는다(키 파생 객체).",
    },
    {
      id: "one-way", t: "앞으로는 곱셈 몇 번, 거꾸로는 표를 뒤지는 수밖에 없다",
      key: "지수 → 값은 제곱-곱으로 금방이다. 값 → 지수(==이산 로그==)는 지름길이 없어 하나씩 넣어 본다.",
      ex: `
x      1  2  3  4  5  6  7  8  9 10 11
5^x    5  2 10  4 20  8 17 16 11  9 22
x     12 13 14 15 16 17 18 19 20 21 22
5^x   18 21 13 19  3 15  6  7 12 14  1
                       # 1~22 가 한 번씩 나오고 22칸마다 반복
8 의 지수는?  →  표에서 찾는다: 6`,
      code: [
        [String.raw`table = [pow(g, x, p) for x in range(1, p)]`, "컴프리헨션: x = 1..22 마다 5^x mod 23 을 모은 목록"],
        [String.raw`table[:6]`, "→ `[5, 2, 10, 4, 20, 8]`  `[:6]` 은 앞 6개"],
        [String.raw`sorted(table) == list(range(1, p))`, "→ `True`  1~22 가 빠짐없이 한 번씩"],
        [String.raw`table.index(8) + 1`, "값 8 의 칸 번호 = 지수. 목록은 0부터 세서 +1. → `6`"],
      ],
      trap: "g 를 아무거나 고르면 안 된다. 5 는 22칸을 다 돌지만 2 는 11칸만 돌고 1 로 돌아온다.",
    },
    {
      id: "eve", t: "p 가 23 이면 도청자가 22칸을 뒤져 비밀을 훔친다",
      key: "Eve 는 p, g, A, B 를 다 봤다. 5^x = 8 인 x 를 ==전수조사==로 찾으면 공유 비밀까지 나온다.",
      ex: `
Eve 가 본 것:  p=23  g=5  A=8  B=19
5^1=5  5^2=2  5^3=10  5^4=4  5^5=20  5^6=8   →  a = 6
B^a = 19^6 mod 23 = 2                       →  공유 비밀 탈취`,
      code: [
        [String.raw`eve_a = next(x for x in range(1, p) if pow(g, x, p) == A)`, "`next(… for … if …)` 는 조건에 맞는 첫 값. → `6`"],
        [String.raw`pow(B, eve_a, p)`, "Alice 의 계산을 그대로 흉내 낸다. → `2`  탈취 성공"],
      ],
      trap: "안전성은 공식이 비밀이라서 나오지 않는다. 공식은 다 공개돼 있고, p 가 커야 안전하다.",
    },
    {
      id: "mitm", t: "인증이 없으면 Mallory 가 가운데서 비밀 두 개를 따로 만든다",
      key: "Mallory 는 A, B 를 가로채고 자기 M 을 양쪽에 준다. 둘의 비밀은 ==서로 다르고== Mallory 는 둘 다 안다.",
      ex: `
Mallory  m = 9  →  M = 5^9 mod 23 = 11
Alice:  M^a = 11^6  mod 23 = 9     Mallory:  A^m = 8^9  mod 23 = 9
Bob:    M^b = 11^15 mod 23 = 10    Mallory:  B^m = 19^9 mod 23 = 10`,
      fig: "<svg viewBox='0 0 640 190' font-size='14' text-anchor='middle' fill='currentColor'>" +
        "<rect x='10' y='10' width='150' height='140' rx='8' fill='none' stroke='currentColor'/>" +
        "<rect x='245' y='10' width='150' height='140' rx='8' fill='none' stroke='currentColor' stroke-dasharray='5 4'/>" +
        "<rect x='480' y='10' width='150' height='140' rx='8' fill='none' stroke='currentColor'/>" +
        "<text x='85' y='36' font-weight='bold'>Alice  a=6</text><text x='85' y='126'>11^6 = 9</text>" +
        "<text x='320' y='36' font-weight='bold'>Mallory  m=9</text>" +
        "<text x='320' y='106'>8^9 = 9</text><text x='320' y='130'>19^9 = 10</text>" +
        "<text x='555' y='36' font-weight='bold'>Bob  b=15</text><text x='555' y='126'>11^15 = 10</text>" +
        "<line x1='165' y1='62' x2='232' y2='62' stroke='currentColor'/><polygon points='241,62 231,57 231,67'/>" +
        "<text x='202' y='55'>8</text>" +
        "<line x1='400' y1='62' x2='467' y2='62' stroke='currentColor'/><polygon points='476,62 466,57 466,67'/>" +
        "<text x='437' y='55'>11</text>" +
        "<line x1='408' y1='84' x2='475' y2='84' stroke='currentColor'/><polygon points='399,84 409,79 409,89'/>" +
        "<text x='437' y='102'>19</text>" +
        "<line x1='173' y1='84' x2='240' y2='84' stroke='currentColor'/><polygon points='164,84 174,79 174,89'/>" +
        "<text x='202' y='102'>11</text>" +
        "<text x='320' y='178' opacity='.7'>Alice 의 9 ≠ Bob 의 10.  Mallory 는 둘 다 안다</text></svg>",
      code: [
        [String.raw`m = 9`, "Mallory 의 비밀"],
        [String.raw`M = pow(g, m, p)`, "가짜 공개 값. → `11`"],
        [String.raw`alice_s, bob_s = pow(M, a, p), pow(M, b, p)`, "둘 다 상대 값인 줄 알고 M 을 쓴다. → `9`, `10`"],
        [String.raw`alice_s == bob_s`, "→ `False`  Alice 와 Bob 의 비밀이 다르다"],
        [String.raw`pow(A, m, p), pow(B, m, p)`, "→ `(9, 10)`  Mallory 는 양쪽 비밀을 다 계산한다"],
      ],
      trap: "DH 는 엿듣기만 막는다. 바꿔치기는 상대 공개 값을 서명·인증서로 확인해야 막힌다(TLS 객체).",
    },
    {
      id: "big-p", t: "실제 p 는 2048비트 이상이라 표를 만들 수 없다",
      key: "같은 `pow` 가 2000비트 넘는 수에서도 순식간에 끝난다. 거꾸로 가는 표는 ==2^2000칸==이 넘어 못 만든다.",
      ex: `
            p              표 칸 수       Eve
장난감      23             22             바로 찾음
실전        2048비트 이상  약 2^2048      우주 나이로도 부족
요즘        X25519, 키 32바이트            # 타원곡선 키 교환 객체`,
      code: [
        [String.raw`import secrets`, "암호용 난수(표준 라이브러리)"],
        [String.raw`P = 2**2203 - 1`, "메르센 소수 2^2203 − 1. 감각용 큰 소수"],
        [String.raw`P.bit_length()`, "→ `2203`  비트 수"],
        [String.raw`x = secrets.randbelow(P - 3) + 2`, "Alice 비밀. → 매번 다른 큰 수"],
        [String.raw`y = secrets.randbelow(P - 3) + 2`, "Bob 비밀"],
        [String.raw`X, Y = pow(3, x, P), pow(3, y, P)`, "공개 값. 제곱-곱 수천 번이라 순식간"],
        [String.raw`assert pow(Y, x, P) == pow(X, y, P)`, "원리 그대로 공유 비밀이 같다"],
      ],
      trap: "메르센 소수는 감각용이다. 실전 유한체 DH 는 RFC 7919 의 ffdhe2048 같은 정해진 그룹을 쓴다.",
    },
  ],
});

LAB.add({
  id: "ecdh", g: "pubkey", name: "타원곡선 키 교환", en: "ECDH · X25519",
  one: "디피-헬먼을 타원곡선 위에서 한다. 키 32바이트로 같은 비밀을 만든다.",
  needs: ["dh"],
  mods: [
    {
      id: "keypair", t: "X25519 키는 개인 키도 공개 키도 32바이트다",
      key: "DH 를 ==타원곡선== 위에서 하면 공개 값이 256바이트에서 32바이트로 준다. 안전성은 오히려 높다.",
      ex: `
                    공개 값 크기    안전성(대략)
유한체 DH 2048비트   256바이트       112비트
X25519               32바이트       128비트`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import x25519`, "X25519 모듈"],
        [String.raw`alice = x25519.X25519PrivateKey.generate()`, "개인 키 객체. → 매번 다른 키"],
        [String.raw`alice_pub = alice.public_key()`, "공개 키는 개인 키에서 계산한다"],
        [String.raw`len(alice.private_bytes_raw())`, "→ `32`  개인 키 32바이트"],
        [String.raw`len(alice_pub.public_bytes_raw())`, "→ `32`  공개 키도 32바이트. 이것만 보낸다"],
      ],
      trap: "`X25519PrivateKey` 를 그대로 보내면 안 된다. 상대에게 주는 것은 `public_key()` 쪽이다.",
    },
    {
      id: "exchange", t: "exchange(상대 공개 키) 한 줄이 DH 의 B^a 다",
      key: "각자 `내 개인 키.exchange(상대 공개 키)` 를 부르면 ==같은 32바이트==가 나온다. 오가는 것은 공개 키뿐이다.",
      ex: `
DH (p=23)                       X25519
A = pow(5, 6, 23)    →  8       alice.public_key()
s = pow(19, 6, 23)   →  2       alice.exchange(bob_pub)
s = pow(8, 15, 23)   →  2       bob.exchange(alice_pub)`,
      code: [
        [String.raw`bob = x25519.X25519PrivateKey.generate()`, "Bob 의 개인 키"],
        [String.raw`bob_pub = bob.public_key()`, ""],
        [String.raw`s1 = alice.exchange(bob_pub)`, "→ 매번 다른 32바이트 공유 비밀"],
        [String.raw`s2 = bob.exchange(alice_pub)`, "Bob 쪽 계산"],
        [String.raw`s1 == s2`, "→ `True`"],
      ],
    },
    {
      id: "point-mult", t: "공개 키 = 개인 키 × 기준점. 거꾸로는 못 간다",
      key: "g^a mod p 자리에 ==a·G==(기준점 G 를 a 번 더하기)가 들어간다. 같은 개인 키는 언제나 같은 공개 키가 된다.",
      ex: `
유한체 DH:  A = g^a mod p      거꾸로 = 이산 로그
타원곡선:   A = a·G            거꾸로 = 타원곡선 이산 로그
X25519:     곡선 y² = x³ + 486662x² + x  (mod 2^255 − 19)
            기준점 G 의 x 좌표 = 9`,
      code: [
        [String.raw`k = bytes.fromhex(
    "77076d0a7318a57d3c16c17251b26645"
    "df4c2f87ebc0992ab177fba51db92c2a")`, "RFC 7748 6.1절 Alice 개인 키. 붙여 쓴 문자열은 하나로 이어진다"],
        [String.raw`fixed = x25519.X25519PrivateKey.from_private_bytes(k)`, "32바이트 → 키 객체"],
        [String.raw`fixed.public_key().public_bytes_raw().hex()`, "→ `'8520f0098930a754…'`  RFC 문서의 값과 같다"],
      ],
      trap: "공개 키에서 개인 키를 되찾는 것은 2^128 번쯤 걸린다. 개인 키가 32바이트라고 약한 게 아니다.",
    },
    {
      id: "mitm", t: "공개 키를 바꿔치기하면 Mallory 가 양쪽 비밀을 다 안다",
      key: "X25519 도 DH 라서 인증이 없으면 똑같이 뚫린다. Alice 와 Bob 의 비밀은 ==서로 다르고==, 각각 Mallory 와 맞는다.",
      ex: `
Alice ── alice_pub ──▶ [Mallory] ── mal_pub ──▶ Bob
Alice ◀── mal_pub ──── [Mallory] ◀── bob_pub ── Bob
Alice 의 비밀 = Mallory 의 비밀 1
Bob 의 비밀   = Mallory 의 비밀 2      # 1 ≠ 2, 둘 다 Mallory 손에`,
      code: [
        [String.raw`mal = x25519.X25519PrivateKey.generate()`, "Mallory 의 키"],
        [String.raw`mal_pub = mal.public_key()`, ""],
        [String.raw`ka = alice.exchange(mal_pub)`, "Alice 는 Bob 의 공개 키라고 믿는다"],
        [String.raw`kb = bob.exchange(mal_pub)`, "Bob 은 Alice 의 것이라고 믿는다"],
        [String.raw`ka == kb`, "→ `False`  둘의 비밀이 다르다"],
        [String.raw`ka == mal.exchange(alice_pub) and kb == mal.exchange(bob_pub)`, "→ `True`  Mallory 는 두 비밀을 다 갖는다"],
      ],
      trap: "도청이 불가능하다고 안전한 게 아니다. 상대가 누구인지 확인하지 않은 키 교환은 반쪽이다.",
    },
    {
      id: "authenticate", t: "공개 키에 서명을 붙이면 바꿔치기가 들통난다",
      key: "Bob 이 자기 X25519 공개 키에 ==오래 쓰는 서명 키==로 서명한다. Alice 는 미리 아는 Bob 의 검증 키로 확인한다.",
      ex: `
Bob:    sig = 서명(bob_id, bob_pub)          # bob_id = Bob 의 신원 키
Alice:  검증(bob_id 공개 키, 받은 키, sig)
        받은 키 = bob_pub  →  통과
        받은 키 = mal_pub  →  InvalidSignature   # TLS 가 인증서로 하는 일`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import ed25519`, "서명 키(디지털 서명 객체)"],
        [String.raw`from cryptography.exceptions import InvalidSignature`, ""],
        [String.raw`bob_id = ed25519.Ed25519PrivateKey.generate()`, "Bob 의 신원 키. 공개 쪽은 Alice 가 미리 안다"],
        [String.raw`sig = bob_id.sign(bob_pub.public_bytes_raw())`, "공개 키 32바이트에 서명 → 64바이트"],
        [String.raw`bob_id.public_key().verify(sig, bob_pub.public_bytes_raw())`, "진짜 키: 조용히 통과(`None`)"],
        [String.raw`try:
    bob_id.public_key().verify(sig, mal_pub.public_bytes_raw())
except InvalidSignature:
    print("바꿔치기 발견")`, "→ `바꿔치기 발견`  `try/except` 는 에러가 나면 except 로 간다"],
      ],
      trap: "Mallory 가 자기 키에 자기 서명을 붙여도 소용없다. 검증 키를 미리 알고 있어야 의미가 있다.",
    },
    {
      id: "hkdf", t: "공유 비밀은 키가 아니라 키의 재료다",
      key: "exchange 결과에는 곡선의 구조가 남아 있다. ==HKDF== 로 섞어 용도별 키를 뽑는다.",
      ex: `
s1 (32바이트) ──HKDF(info="c2s")──▶ 키 1  32바이트
              ──HKDF(info="s2c")──▶ 키 2  32바이트   # info 가 다르면 다른 키
양쪽이 같은 s1, 같은 info 로 뽑으므로 키도 같다`,
      code: [
        [String.raw`from cryptography.hazmat.primitives import hashes`, ""],
        [String.raw`from cryptography.hazmat.primitives.kdf.hkdf import HKDF`, "키 파생 함수(키 파생 객체)"],
        [String.raw`def kdf(secret, info):
    return HKDF(algorithm=hashes.SHA256(), length=32,
                salt=None, info=info).derive(secret)`, "HKDF 객체는 한 번만 쓰므로 매번 새로 만든다"],
        [String.raw`k1, k2 = kdf(s1, b"c2s"), kdf(s1, b"s2c")`, "32바이트 → 32바이트 두 개"],
        [String.raw`k1 == k2`, "→ `False`  info 만 달라도 다른 키"],
        [String.raw`kdf(s2, b"c2s") == k1`, "→ `True`  Bob 도 자기 s2 로 같은 키를 얻는다"],
      ],
      trap: "`AESGCM(s1)` 처럼 exchange 결과를 바로 키로 쓰지 않는다. 길이가 32라 돌아가 버리는 게 함정이다.",
    },
  ],
});

LAB.add({
  id: "rsa", g: "pubkey", name: "RSA", en: "RSA · OAEP",
  one: "공개 키로 잠그고 개인 키로 연다. 안전성은 n 의 소인수분해가 어렵다는 것 하나.",
  needs: ["modular"],
  mods: [
    {
      id: "keypair", t: "p=3, q=11 이면 공개 키 (33, 3), 개인 키 7",
      key: "n = p×q 와 e 는 공개한다. d 는 ==e×d mod φ = 1== 인 수이고, φ 를 구하려면 p, q 가 필요하다.",
      ex: `
n = 3 × 11          = 33
φ = (3−1) × (11−1)  = 20
e = 3                              # 공개 지수
d: 3×d mod 20 = 1   →  d = 7       # 3×7 = 21 = 20 + 1
공개 키 (n=33, e=3)     개인 키 d=7`,
      code: [
        [String.raw`p, q = 3, 11`, "비밀 소수 두 개"],
        [String.raw`n, phi = p * q, (p - 1) * (q - 1)`, "→ `33`, `20`"],
        [String.raw`e = 3`, "공개 지수"],
        [String.raw`d = pow(e, -1, phi)`, "`pow(e, -1, φ)` 는 mod φ 역수(3.8+). → `7`"],
        [String.raw`e * d % phi`, "→ `1`  확인"],
      ],
      trap: "공개 키에는 p, q, φ 가 없다. 셋 중 하나만 새도 d 가 바로 계산된다.",
    },
    {
      id: "encrypt-decrypt", t: "공개 키로 잠그고 개인 키로 연다: H(8) → 17 → 8",
      key: "암호화는 ==c = m^e mod n==, 복호화는 m = c^d mod n. 같은 `pow` 에 지수만 바꿔 넣는다.",
      ex: `
글자  m    m^3     c = m^3 mod 33
H     8    512  →  17
I     9    729  →  3
17^7 mod 33 = 8  → H        3^7 mod 33 = 9  → I`,
      code: [
        [String.raw`msg = [8, 9]`, "`HI` 를 A=1 … Z=26 으로 바꾼 수"],
        [String.raw`ct = [pow(m, e, n) for m in msg]`, "공개 키 (n, e) 로 암호화. → `[17, 3]`"],
        [String.raw`[pow(c, d, n) for c in ct]`, "개인 키 d 로 복호화. → `[8, 9]`"],
      ],
      trap: "m 은 n 보다 작아야 한다. 40 을 넣으면 40 mod 33 = 7 이 돌아온다(하이브리드 객체).",
    },
    {
      id: "deterministic", t: "교과서 RSA 는 같은 평문이 늘 같은 암호문이라 추측이 확인된다",
      key: "평문 후보가 Y/N 처럼 적으면 공개 키로 ==전부 암호화해 비교==한다. 개인 키가 필요 없다.",
      ex: `
가로챈 암호문: 16           평문은 Y(25) 아니면 N(14)
Y:  25^3 mod 33 = 16   ← 같다
N:  14^3 mod 33 = 5
→ 평문은 Y`,
      code: [
        [String.raw`seen = 16`, "가로챈 암호문"],
        [String.raw`guess = {ch: pow(v, e, n) for ch, v in [("Y", 25), ("N", 14)]}`, "딕셔너리 컴프리헨션. → `{'Y': 16, 'N': 5}`"],
        [String.raw`[ch for ch, c in guess.items() if c == seen]`, "→ `['Y']`  개인 키 없이 평문 확인"],
      ],
      trap: "후보가 2개든 2^30개든 같다. 결정적 암호는 '이 평문인가?' 질문에 답해 버린다.",
    },
    {
      id: "malleable", t: "암호문에 2^e 를 곱하면 평문이 두 배가 된다",
      key: "(m×2)^e = m^e × 2^e. 키 없이 ==암호문을 고쳐== 평문을 원하는 배수로 바꾼다.",
      ex: `
가로챈 c = 17                  # H(8) 의 암호문. 공격자는 평문을 모른다
c' = 17 × 2^3 mod 33 = 136 mod 33 = 4
수신자 복호화:  4^7 mod 33 = 16 = 8 × 2`,
      code: [
        [String.raw`c_evil = ct[0] * pow(2, e, n) % n`, "17 × 8 mod 33. → `4`"],
        [String.raw`pow(c_evil, d, n)`, "수신자는 의심 없이 복호화. → `16`  = 8 × 2"],
      ],
      trap: "금액이나 개수라면 두 배가 된다. 패딩(OAEP)이 이 곱셈 구조를 깨뜨린다.",
    },
    {
      id: "factor", t: "n 을 소인수분해하면 개인 키가 통째로 나온다",
      key: "공격자는 (n=33, e=3) 만 안다. 33 = 3×11 로 쪼개면 φ 와 d 를 ==주인과 같은 방법==으로 계산한다.",
      ex: `
33 ÷ 2  →  안 나눠진다
33 ÷ 3  →  11                       # 찾았다
φ = 2 × 10 = 20   →   d = 3^-1 mod 20 = 7`,
      code: [
        [String.raw`f = next(x for x in range(2, n) if n % x == 0)`, "작은 수부터 나눠 본다. → `3`"],
        [String.raw`d_found = pow(e, -1, (f - 1) * (n // f - 1))`, "`//` 는 몫. n // f = 11. → `7`"],
        [String.raw`d_found == d`, "→ `True`  개인 키 복구"],
      ],
      trap: "n 이 2048비트면 이 반복문은 끝나지 않는다. RSA 전체가 그 하나에 기댄다.",
    },
    {
      id: "real-key", t: "실제 키는 n 2048비트, e = 65537 이다",
      key: "`generate_private_key` 가 큰 소수 p, q 를 뽑아 ==같은 공식==으로 n, d 를 만든다. 숫자만 커졌다.",
      ex: `
          장난감      실제
p, q      3, 11       각 1024비트
n         33          2048비트 (256바이트)
e         3           65537
d         7           약 2048비트`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import rsa`, "RSA 모듈"],
        [String.raw`key = rsa.generate_private_key(public_exponent=65537, key_size=2048)`, "→ 매번 다른 키. 큰 소수 찾기라 조금 걸린다"],
        [String.raw`pn = key.public_key().public_numbers()`, "공개 키의 숫자 (n, e)"],
        [String.raw`pn.e, pn.n.bit_length()`, "→ `(65537, 2048)`"],
        [String.raw`sn = key.private_numbers()`, "개인 키의 숫자 (p, q, d, …)"],
        [String.raw`sn.p * sn.q == pn.n`, "→ `True`  n = p × q 그대로"],
        [String.raw`pow(pow(42, pn.e, pn.n), sn.d, pn.n)`, "교과서 공식이 그대로 돈다(확인용). → `42`"],
      ],
      trap: "숫자를 꺼내 `pow` 로 직접 암호화하면 교과서 RSA 로 돌아간다. 암호화는 늘 `encrypt(…, OAEP)` 로 한다.",
    },
    {
      id: "oaep", t: "OAEP 는 무작위를 섞어 같은 평문도 매번 다른 암호문으로 만든다",
      key: "실전 RSA 암호화는 ==OAEP 패딩==을 쓴다. 같은 평문이 매번 다르게 나와 추측 확인이 막힌다.",
      ex: `
교과서:  Y → 16,  Y → 16,  Y → 16          # 매번 같다
OAEP:    Y → 256바이트 c1,  Y → 256바이트 c2  # c1 ≠ c2
         복호화하면 둘 다 Y`,
      code: [
        [String.raw`from cryptography.hazmat.primitives import hashes`, ""],
        [String.raw`from cryptography.hazmat.primitives.asymmetric import padding`, ""],
        [String.raw`oaep = padding.OAEP(mgf=padding.MGF1(hashes.SHA256()),
                    algorithm=hashes.SHA256(), label=None)`, "OAEP 설정. 해시는 SHA-256"],
        [String.raw`c1 = key.public_key().encrypt(b"Y", oaep)`, "1바이트 → 256바이트"],
        [String.raw`c2 = key.public_key().encrypt(b"Y", oaep)`, "같은 평문을 한 번 더"],
        [String.raw`len(c1), c1 == c2`, "→ `(256, False)`"],
        [String.raw`key.decrypt(c1, oaep), key.decrypt(c2, oaep)`, "→ `(b'Y', b'Y')`"],
      ],
      trap: "`padding.PKCS1v15()` 암호화는 옛 방식이다. 복호화 오류 메시지로 뚫린 역사가 있다(블라이헨바허).",
    },
    {
      id: "oaep-tamper", t: "OAEP 암호문은 1비트만 고쳐도 복호화가 거부된다",
      key: "OAEP 는 풀린 값의 ==형식을 검사==한다. 곱셈 조작이나 비트 변조로 만든 암호문은 에러가 난다.",
      ex: `
c1 의 마지막 바이트  …  xx  →  xx ⊕ 01      # 1비트 뒤집기
decrypt  →  ValueError                      # 교과서 RSA 는 엉뚱한 값을 그냥 냈다`,
      code: [
        [String.raw`bad = c1[:-1] + bytes([c1[-1] ^ 1])`, "`c1[-1] ^ 1` 은 마지막 바이트의 맨 끝 비트 뒤집기"],
        [String.raw`try:
    key.decrypt(bad, oaep)
except ValueError:
    print("변조 거부")`, "→ `변조 거부`"],
        [String.raw`c_x2 = int.from_bytes(c1, "big") * pow(2, pn.e, pn.n) % pn.n`, "교과서 RSA 를 깬 2^e 곱하기를 그대로 해 본다"],
        [String.raw`try:
    key.decrypt(c_x2.to_bytes(256, "big"), oaep)
except ValueError:
    print("조작 거부")`, "→ `조작 거부`  정수 → 256바이트로 되돌려 넣는다"],
      ],
      trap: "형식 검사는 무결성 보장이 아니다. 누가 보냈는지까지 확인하려면 서명이나 AEAD 가 따로 필요하다.",
    },
  ],
});

LAB.add({
  id: "hybrid", g: "pubkey", name: "하이브리드 암호화", en: "ECIES · X25519 + HKDF + AES-GCM",
  one: "공개 키 연산으로는 짧은 비밀만 나누고, 본문은 빠른 대칭 암호가 맡는다.",
  needs: ["ecdh", "kdf", "aead"],
  mods: [
    {
      id: "size-limit", t: "공개 키 암호 한 번에는 짧은 비밀만 들어간다",
      key: "RSA 는 n 보다 큰 수를 못 담고, 2048비트 OAEP 도 ==190바이트==가 한계다. 게다가 느리다.",
      ex: `
장난감 RSA (n=33, e=3, d=7) 로 40 을 보내면
40 mod 33 = 7  →  7^3 mod 33 = 13  →  복호화 7      # 40 이 아니다
RSA-2048 + OAEP(SHA-256):  190바이트까지, 191바이트 → 에러`,
      code: [
        [String.raw`pow(pow(40, 3, 33), 7, 33)`, "암호화 후 복호화. → `7`  40 이 사라졌다"],
        [String.raw`from cryptography.hazmat.primitives import hashes`, ""],
        [String.raw`from cryptography.hazmat.primitives.asymmetric import padding, rsa`, ""],
        [String.raw`rk = rsa.generate_private_key(public_exponent=65537, key_size=2048)`, "→ 매번 다른 RSA-2048 키"],
        [String.raw`oaep = padding.OAEP(mgf=padding.MGF1(hashes.SHA256()),
                    algorithm=hashes.SHA256(), label=None)`, ""],
        [String.raw`len(rk.public_key().encrypt(bytes(190), oaep))`, "190바이트 → 256바이트. → `256`"],
        [String.raw`try:
    rk.public_key().encrypt(bytes(191), oaep)
except ValueError:
    print("너무 길다")`, "→ `너무 길다`  256 − 2×32 − 2 = 190 이 한계"],
      ],
      trap: "긴 데이터를 190바이트씩 잘라 RSA 로 여러 번 암호화하지 않는다. 느리고 조각 순서도 보호되지 않는다.",
    },
    {
      id: "send", t: "보내는 쪽: 임시 키 → 공유 비밀 → HKDF → AES-GCM",
      key: "보내는 쪽은 Bob 의 ==공개 키만== 있으면 된다. 이번 메시지용 임시 키로 DH 를 하고, 뽑은 키로 본문을 AEAD 암호화한다.",
      ex: `
Bob 공개 키 B = 19                 # p=23, g=5, Bob 비밀 b=15
임시 비밀 r = 4   →  R = 5^4 mod 23 = 4
공유 비밀 S = B^r = 19^4 mod 23 = 3
키 = TH8(S,01), TH8(S,02) = 80 F3   # 실전은 HKDF
"HI"  48 49 ⊕ 80 F3  →  C8 BA       # 실전은 AES-GCM
보냄: (R = 4, C8 BA)`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import x25519`, ""],
        [String.raw`from cryptography.hazmat.primitives.kdf.hkdf import HKDF`, ""],
        [String.raw`from cryptography.hazmat.primitives.ciphers.aead import AESGCM`, ""],
        [String.raw`import os`, ""],
        [String.raw`def derive(S):
    return HKDF(algorithm=hashes.SHA256(), length=32,
                salt=None, info=b"hybrid v1").derive(S)`, "공유 비밀 32바이트 → AES 키 32바이트"],
        [String.raw`bob = x25519.X25519PrivateKey.generate()`, "수신자 Bob 의 장기 키. 공개 키는 알려져 있다"],
        [String.raw`eph = x25519.X25519PrivateKey.generate()`, "이번 메시지에만 쓰는 임시 키 (장난감의 r)"],
        [String.raw`key = derive(eph.exchange(bob.public_key()))`, "S → 키. → 매번 다른 32바이트"],
        [String.raw`nonce = os.urandom(12)`, "→ 매번 다른 12바이트"],
        [String.raw`ct = AESGCM(key).encrypt(nonce, b"HI", None)`, "2바이트 → 18바이트 (태그 16 포함)"],
      ],
    },
    {
      id: "receive", t: "받는 쪽은 개인 키와 R 만으로 같은 키를 만든다",
      key: "Bob 은 받은 임시 공개 키 R 과 ==자기 개인 키==로 exchange 한다. 같은 S, 같은 키가 나와 복호화된다.",
      ex: `
받은 것:  R = 4,  C8 BA
S = R^b = 4^15 mod 23 = 3            # 보내는 쪽과 같은 3
키 80 F3  →  C8 BA ⊕ 80 F3 = 48 49 = "HI"`,
      code: [
        [String.raw`R = eph.public_key()`, "암호문과 함께 보내는 값 (32바이트)"],
        [String.raw`del eph`, "임시 개인 키는 바로 버린다"],
        [String.raw`key2 = derive(bob.exchange(R))`, "Bob 쪽: 자기 개인 키 + R"],
        [String.raw`key2 == key`, "→ `True`"],
        [String.raw`AESGCM(key2).decrypt(nonce, ct, None)`, "→ `b'HI'`"],
      ],
      trap: "보내는 쪽은 자기가 보낸 메시지를 다시 못 연다. 임시 개인 키를 버렸기 때문이다.",
    },
    {
      id: "seal", t: "한 함수로 묶으면 ECIES: R ‖ nonce ‖ 암호문을 보낸다",
      key: "임시 키 생성부터 암호화까지가 함수 하나다. 본문 크기와 상관없이 ==R 32 + nonce 12 + 태그 16 = 60바이트==만 붙는다.",
      ex: `
묶음 = R (32) ‖ nonce (12) ‖ 암호문 (평문 + 16)
평문 14000바이트  →  묶음 14060바이트      # RSA 였다면 190바이트가 한계
열 때:  [:32] → R,  [32:44] → nonce,  [44:] → 암호문`,
      code: [
        [String.raw`def seal(pub, msg):
    e = x25519.X25519PrivateKey.generate()
    n = os.urandom(12)
    c = AESGCM(derive(e.exchange(pub))).encrypt(n, msg, None)
    return e.public_key().public_bytes_raw() + n + c`, "임시 키는 함수 안에서 만들고 버린다"],
        [String.raw`def open_(priv, blob):
    R = x25519.X25519PublicKey.from_public_bytes(blob[:32])
    k = derive(priv.exchange(R))
    return AESGCM(k).decrypt(blob[32:44], blob[44:], None)`, "슬라이싱으로 R, nonce, 암호문을 잘라 낸다"],
        [String.raw`blob = seal(bob.public_key(), b"report " * 2000)`, "14000바이트 → 묶음"],
        [String.raw`len(blob)`, "→ `14060`  = 32 + 12 + 14000 + 16"],
        [String.raw`open_(bob, blob)[:7]`, "→ `b'report '`"],
      ],
      trap: "이것은 ECIES 의 뼈대다. 표준은 HPKE(RFC 9180)이고, 직접 만들기보다 표준 구현을 쓴다.",
    },
    {
      id: "ephemeral", t: "임시 키는 메시지마다 새로 만든다",
      key: "같은 평문을 두 번 보내도 R 과 암호문이 ==매번 다르다==. r 을 재사용하면 키가 같아져 키 재사용 사고가 난다.",
      ex: `
r 을 또 4 로 쓰면  →  S = 3,  키 = 80 F3 그대로
"HI" 48 49 ⊕ 80 F3 = C8 BA       "NO" 4E 4F ⊕ 80 F3 = CE BC
C8 BA ⊕ CE BC = 06 06 = "HI" ⊕ "NO"     # 키 없이 평문 관계가 샌다`,
      code: [
        [String.raw`b1 = seal(bob.public_key(), b"HI")`, "같은 평문을"],
        [String.raw`b2 = seal(bob.public_key(), b"HI")`, "두 번 보낸다"],
        [String.raw`b1[:32] == b2[:32], b1 == b2`, "→ `(False, False)`  R 도 암호문도 다르다"],
        [String.raw`len(b1)`, "→ `62`  = 32 + 12 + 2 + 16"],
        [String.raw`bytes(x ^ y for x, y in zip(b"HI", b"NO")).hex()`, "장난감에서 샌 값 확인. `zip` 은 두 바이트열을 짝짓기. → `'0606'`"],
      ],
    },
    {
      id: "wrong-key", t: "다른 개인 키나 고친 묶음은 InvalidTag 로 거부된다",
      key: "Bob 의 개인 키가 아니면 다른 키가 나와 ==태그 검사==에서 막힌다. 1비트 변조도 같다.",
      ex: `
Eve 개인 키로 열기   →  다른 S  →  다른 키  →  InvalidTag
묶음 끝 1비트 변조   →  태그 불일치           →  InvalidTag`,
      code: [
        [String.raw`from cryptography.exceptions import InvalidTag`, ""],
        [String.raw`eve = x25519.X25519PrivateKey.generate()`, "엉뚱한 개인 키"],
        [String.raw`try:
    open_(eve, b1)
except InvalidTag:
    print("열 수 없음")`, "→ `열 수 없음`"],
        [String.raw`try:
    open_(bob, b1[:-1] + bytes([b1[-1] ^ 1]))
except InvalidTag:
    print("변조 발견")`, "→ `변조 발견`  `^ 1` 로 마지막 비트 뒤집기"],
      ],
      trap: "누가 보냈는지는 모른다. Bob 공개 키는 누구나 쓰므로 Mallory 도 seal 할 수 있다. 발신자 확인은 서명.",
    },
    {
      id: "rsa-wrap", t: "RSA-OAEP 로는 본문이 아니라 AES 키 32바이트만 감싼다",
      key: "본문 키(DEK)를 무작위로 뽑아 AES-GCM 에 쓰고, 그 ==32바이트만== 수신자 RSA 공개 키로 감싼다. PGP·S/MIME 방식이다.",
      ex: `
DEK = 무작위 32바이트
보냄:  RSA-OAEP(DEK) 256바이트 ‖ nonce 12 ‖ AES-GCM(DEK, 본문)
받음:  rk 로 DEK 풀기  →  DEK 로 본문 풀기`,
      code: [
        [String.raw`dek = AESGCM.generate_key(bit_length=256)`, "→ 매번 다른 32바이트 본문 키"],
        [String.raw`wrapped = rk.public_key().encrypt(dek, oaep)`, "32바이트 → 256바이트"],
        [String.raw`n2 = os.urandom(12)`, ""],
        [String.raw`body = AESGCM(dek).encrypt(n2, b"report " * 2000, None)`, "14000바이트 → 14016바이트"],
        [String.raw`len(wrapped), len(body)`, "→ `(256, 14016)`"],
        [String.raw`AESGCM(rk.decrypt(wrapped, oaep)).decrypt(n2, body, None)[:7]`, "DEK 를 풀고 그 키로 본문을. → `b'report '`"],
      ],
      trap: "RSA 감싸기는 전방 비밀성이 없다. rk 가 나중에 새면 지난 메시지가 다 열린다. TLS 1.3 이 버린 이유다.",
    },
  ],
});
