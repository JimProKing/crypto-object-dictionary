/* 그룹: 서명과 증명 — 디지털 서명 · 슈노어 */

LAB.add({
  id: "signature", g: "sign", name: "디지털 서명", en: "Ed25519 · ECDSA · RSA-PSS",
  one: "개인 키로만 찍을 수 있고, 누구나 공개 키로 확인하는 도장.",
  needs: ["hash", "rsa"],
  mods: [
    {
      id: "toy-rsa", t: "서명은 개인 키로 만들고 공개 키로 확인한다",
      key: "RSA 서명은 ==s = h^d mod n==, 검증은 s^e mod n 이 h 와 같은지 본다. 암호화와 키를 쓰는 방향이 반대다.",
      ex: `
공개 키 (n = 33, e = 3)     개인 키 d = 7
서명   s = 20^7 mod 33 = 26          # 7 = 4 + 2 + 1, 제곱-곱
검증   26^3 mod 33 = 20 = h   →  통과`,
      code: [
        [String.raw`n, e, d = 33, 3, 7`, "튜플 풀기: 세 값을 한 번에"],
        [String.raw`h = 20`, "메시지의 해시 (다음 모듈)"],
        [String.raw`s = pow(h, d, n)`, "`pow(b, e, m)` = b^e mod m. → `26`"],
        [String.raw`pow(s, e, n) == h`, "공개 키 (n, e) 만으로 확인. → `True`"],
      ],
      trap: "'개인 키로 암호화하면 서명'은 교과서 RSA 에서만 맞다. ECDSA·Ed25519 는 전혀 다른 계산이다.",
    },
    {
      id: "hash-then-sign", t: "메시지 대신 메시지의 해시에 서명한다",
      key: "아무리 긴 메시지도 먼저 ==해시로 줄이고== 그 해시에 서명한다. 서명은 한 번, 크기는 고정이다.",
      ex: `
P5  →  TH8  →  56            # 장난감 해시, 1바이트
56  =  5 × 16 + 6 = 86
h   =  86 mod 33 = 20         # RSA 에 들어갈 크기로 줄인다`,
      code: [
        [String.raw`import hashlib`, ""],
        [String.raw`digest = hashlib.sha256(b"P5").digest()`, "2바이트 → 32바이트 지문"],
        [String.raw`h = int.from_bytes(digest, "big") % n`, "정수로 바꿔 mod 33. → `5`"],
        [String.raw`s = pow(h, d, n)`, "→ `14`"],
        [String.raw`pow(s, e, n) == h`, "→ `True`"],
      ],
      trap: "`% 33` 은 장난감 키가 작아서다. 실제로는 32바이트 지문 전체(에 패딩을 씌운 값)에 서명한다.",
    },
    {
      id: "tamper", t: "메시지를 P9 로 바꾸면 해시가 달라져 검증이 깨진다",
      key: "서명은 그 해시 하나에만 맞는다. 메시지가 한 글자라도 바뀌면 ==s^e 와 새 해시가 어긋난다==.",
      ex: `
받은 것   P9,  서명 26                # 원래는 P5 의 서명
s^3       26^3 mod 33 = 20
새 해시   TH8(P9) = 5E = 94,  94 mod 33 = 28
20 ≠ 28   →  거부`,
      code: [
        [String.raw`h9 = int.from_bytes(hashlib.sha256(b"P9").digest(), "big") % n`, "바뀐 메시지의 해시. → `16`"],
        [String.raw`pow(s, e, n)`, "서명이 가리키는 해시. → `5`"],
        [String.raw`pow(s, e, n) == h9`, "→ `False`  P5 의 서명은 P9 에 안 맞는다"],
      ],
      trap: "장난감은 해시 나머지가 33가지뿐이라 1/33 확률로 우연히 맞는다. 실제 해시는 2^256 가지다.",
    },
    {
      id: "forgery", t: "해시 없이 서명하면 서명부터 골라 위조한다",
      key: "m 에 바로 서명하는 방식이면 공격자는 ==아무 s 를 고르고 m = s^e== 를 계산한다. 개인 키가 필요 없다.",
      ex: `
고른 서명   s = 7
m = 7^3 = 343,  343 mod 33 = 13   →  M   (A=1 … Z=26)
(m = 13, s = 7)  →  검증 통과              # 개인 키 없이`,
      code: [
        [String.raw`fake_s = 7`, "서명부터 정한다"],
        [String.raw`m = pow(fake_s, e, n)`, "공개 키만 쓴다. → `13`"],
        [String.raw`pow(m, d, n) == fake_s`, "진짜 개인 키로 서명해도 같은 값. → `True`"],
        [String.raw`chr(64 + m)`, "`chr` 는 숫자 → 글자. → `'M'`"],
      ],
      trap: "해시를 끼우면 막힌다. s^e 가 어떤 메시지의 해시가 되게 하려면 해시를 거꾸로 풀어야 한다.",
    },
    {
      id: "ed25519", t: "Ed25519 는 키 32바이트, 서명 64바이트",
      key: "실전 서명의 기본값이다. `verify` 는 ==맞으면 아무것도 안 돌려주고, 틀리면 예외==를 던진다.",
      ex: `
개인 키   32바이트          # 서명하는 사람만
공개 키   32바이트          # 모두에게
서명      64바이트          # 메시지 길이와 무관`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import ed25519`, "서명 도구. 키 클래스는 `ed25519.Ed25519PrivateKey`"],
        [String.raw`sk = ed25519.Ed25519PrivateKey.generate()`, "→ 매번 다른 개인 키"],
        [String.raw`pk = sk.public_key()`, "개인 키에서 공개 키를 뽑는다. 거꾸로는 안 된다"],
        [String.raw`msg = b"pay bob 10"`, ""],
        [String.raw`sig = sk.sign(msg)`, "10바이트 → 64바이트 서명"],
        [String.raw`len(sig), len(pk.public_bytes_raw())`, "→ `(64, 32)`"],
        [String.raw`pk.verify(sig, msg)`, "→ `None`  아무 말 없는 것이 통과"],
      ],
      trap: "`if pk.verify(...):` 로 쓰면 통과해도 `None` 이라 거짓이 된다. 판단은 예외로 한다.",
    },
    {
      id: "invalid", t: "메시지가 바뀌거나 남의 키로 찍으면 InvalidSignature",
      key: "변조된 메시지, 다른 사람의 서명 모두 ==`InvalidSignature`== 로 거부된다. 검증자는 공개 키만 있으면 된다.",
      ex: `
pay bob 10  + 원래 서명      →  통과
pay bob 90  + 원래 서명      →  InvalidSignature
pay bob 10  + Eve 의 서명    →  InvalidSignature`,
      code: [
        [String.raw`from cryptography.exceptions import InvalidSignature`, ""],
        [String.raw`def check(pub, m, sg):
    try:
        pub.verify(sg, m)
        return "통과"
    except InvalidSignature:
        return "거부"`, "`try/except`: 예외가 나면 except 로 간다"],
        [String.raw`check(pk, b"pay bob 90", sig)`, "→ `'거부'`"],
        [String.raw`eve = ed25519.Ed25519PrivateKey.generate()`, "다른 사람의 키"],
        [String.raw`check(pk, msg, eve.sign(msg))`, "→ `'거부'`  Eve 는 Alice 의 공개 키에 맞는 서명을 못 만든다"],
      ],
      trap: "MAC 은 검증자도 같은 키로 태그를 만들 수 있다. 서명은 검증자가 못 만들어서 제3자에게 증거가 된다.",
    },
    {
      id: "ecdsa", t: "ECDSA 서명은 찍을 때마다 달라도 둘 다 유효하다",
      key: "ECDSA 는 서명마다 ==난수 k== 를 새로 뽑는다. 그래서 같은 메시지도 서명값이 매번 다르다.",
      ex: `
같은 키, 같은 메시지 두 번
서명 1 ≠ 서명 2              # k 가 달라서
둘 다 검증 통과              # DER 로 싸서 70~72바이트`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import ec`, ""],
        [String.raw`from cryptography.hazmat.primitives import hashes`, ""],
        [String.raw`ek = ec.generate_private_key(ec.SECP256R1())`, "P-256 곡선 개인 키"],
        [String.raw`algo = ec.ECDSA(hashes.SHA256())`, "해시는 SHA-256 으로"],
        [String.raw`s1, s2 = ek.sign(msg, algo), ek.sign(msg, algo)`, "→ 매번 다른 70~72바이트"],
        [String.raw`s1 == s2`, "→ `False`"],
        [String.raw`for sg in (s1, s2):
    ek.public_key().verify(sg, msg, algo)`, "둘 다 예외 없이 통과"],
      ],
      trap: "k 를 재사용하거나 치우치게 뽑으면 개인 키가 복구된다(PS3 사고). 슈노어 객체에서 직접 해 본다.",
    },
    {
      id: "rsa-pss", t: "RSA 서명은 PSS 패딩을 씌워 쓴다",
      key: "실제 RSA 서명은 해시에 ==무작위 소금을 섞은 PSS 패딩==을 씌운다. 서명 길이 = 키 길이(2048비트 = 256바이트).",
      ex: `
교과서   s = h^d mod n                  # forgery 모듈처럼 위조된다
PSS      s = 패딩(해시, 소금)^d mod n
2048비트 키   →   서명 256바이트, 매번 다른 값`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import rsa, padding`, ""],
        [String.raw`rk = rsa.generate_private_key(public_exponent=65537, key_size=2048)`, "e = 65537, n 2048비트. → 매번 다른 키"],
        [String.raw`pss = padding.PSS(mgf=padding.MGF1(hashes.SHA256()),
                  salt_length=padding.PSS.MAX_LENGTH)`, "소금 길이는 최대로"],
        [String.raw`rs = rk.sign(msg, pss, hashes.SHA256())`, "10바이트 → 256바이트 서명"],
        [String.raw`len(rs)`, "→ `256`"],
        [String.raw`rk.public_key().verify(rs, msg, pss, hashes.SHA256())`, "틀리면 `InvalidSignature`"],
      ],
      trap: "`padding.PKCS1v15()` 는 옛 방식이다. 새 코드는 PSS 나 Ed25519 를 쓴다.",
    },
  ],
});

LAB.add({
  id: "schnorr", g: "sign", name: "슈노어 · 영지식 증명", en: "Schnorr · Fiat–Shamir",
  one: "비밀 x 를 보이지 않고 안다는 것만 증명한다. 질문을 해시로 바꾸면 서명.",
  needs: ["modular", "signature"],
  mods: [
    {
      id: "group", t: "g = 2 를 11번 곱하면 1로 돌아온다",
      key: "p = 23 에서 2 의 거듭제곱은 ==11개 값만 돈다==(위수 q = 11). 거듭제곱은 mod 23, 지수 계산은 mod 11 이다.",
      ex: `
x      1  2  3  4  5  6  7  8  9 10 11
2^x    2  4  8 16  9 18 13  3  6 12  1      # mod 23
비밀 x = 7   →   공개 키 Y = 2^7 mod 23 = 13`,
      code: [
        [String.raw`p, q, g = 23, 11, 2`, "튜플 풀기: 장난감 군"],
        [String.raw`[pow(g, i, p) for i in range(1, 12)]`, "→ `[2, 4, 8, 16, 9, 18, 13, 3, 6, 12, 1]`"],
        [String.raw`x = 7`, "증명자(Peggy)의 비밀"],
        [String.raw`Y = pow(g, x, p)`, "공개 키. → `13`  Y 에서 x 를 찾는 것이 이산 로그"],
      ],
      trap: "지수는 mod q(11), 거듭제곱 결과는 mod p(23). 둘을 섞으면 검증이 안 맞는다.",
    },
    {
      id: "commit", t: "증명자는 약속 R = g^k 부터 보낸다",
      key: "이번 증명에만 쓸 난수 k 를 뽑아 ==R = g^k== 를 먼저 보낸다. 이 순간 증명자는 k 에 묶인다.",
      ex: `
Peggy   k = 5                  # 비밀, 이번 한 번만
        R = 2^5 mod 23 = 9     →  Victor 에게 보낸다`,
      code: [
        [String.raw`import secrets`, ""],
        [String.raw`secrets.randbelow(q - 1) + 1`, "→ 매번 다른 1~10. 실전은 이렇게 뽑는다"],
        [String.raw`k = 5`, "손계산과 맞추려고 고정"],
        [String.raw`R = pow(g, k, p)`, "→ `9`"],
      ],
      trap: "R 을 보내기 전에 질문을 알면 안 된다. 순서가 바뀌면 사기꾼도 통과한다(cheat 모듈).",
    },
    {
      id: "response", t: "응답 s = k + c·x 에서 k 가 x 를 가린다",
      key: "Victor 가 질문 c 를 보내면 Peggy 는 ==s = k + c·x mod q== 로 답한다. k 를 모르면 s 에서 x 를 못 꺼낸다.",
      ex: `
Victor  →  c = 3
Peggy   s = 5 + 3 × 7 = 26,   26 mod 11 = 4   →  보낸다`,
      code: [
        [String.raw`c = 3`, "검증자의 질문"],
        [String.raw`k + c * x`, "→ `26`"],
        [String.raw`s = (k + c * x) % q`, "`%` 는 나머지. 지수라서 mod q. → `4`"],
      ],
      trap: "s 는 x 를 품고 있다. k 를 다시 쓰거나 들키면 x 가 바로 나온다(nonce-reuse 모듈).",
    },
    {
      id: "verify", t: "검증자는 g^s 와 R·Y^c 를 비교한다",
      key: "g^s = g^(k+cx) = g^k·(g^x)^c = ==R·Y^c==. Victor 는 x 없이 R, Y, c, s 만으로 확인한다.",
      ex: `
왼쪽     2^4 mod 23 = 16
오른쪽   Y^3 = 13^3 mod 23 = 12,   9 × 12 = 108 mod 23 = 16
16 = 16   →  통과.  Victor 는 x = 7 을 보지 못했다`,
      code: [
        [String.raw`pow(g, s, p)`, "→ `16`"],
        [String.raw`R * pow(Y, c, p) % p`, "`*` 먼저, 그다음 `% p`. → `16`"],
        [String.raw`assert pow(g, s, p) == R * pow(Y, c, p) % p`, "통과"],
      ],
      trap: "곱한 뒤 `% p` 를 빠뜨리면 108 과 16 을 비교해 엉뚱하게 실패한다.",
    },
    {
      id: "cheat", t: "질문을 미리 알면 비밀 없이도 통과한다",
      key: "c 를 먼저 알면 ==s 부터 정하고 R 을 거꾸로== 만든다: R′ = g^s · Y^(q−c). 그래서 약속이 질문보다 먼저다.",
      ex: `
사기꾼   c = 3 을 미리 안다. x 는 모른다
s = 9 로 정한다          2^9 mod 23 = 6
R′ = 6 × Y^8 = 6 × 2 = 12  (mod 23)
검증  R′ × Y^3 = 12 × 12 = 144 mod 23 = 6 = 2^9   →  통과`,
      code: [
        [String.raw`fake_s = 9`, "응답부터 고른다"],
        [String.raw`fake_R = pow(g, fake_s, p) * pow(Y, q - c, p) % p`, "Y^(q−c) 는 Y^(−c) 와 같다. → `12`"],
        [String.raw`pow(g, fake_s, p) == fake_R * pow(Y, c, p) % p`, "→ `True`  x 를 한 번도 안 썼다"],
      ],
      trap: "맞힐 확률은 1/q. 장난감은 1/11 이지만 실제 q 는 약 2^256 이라 찍어서는 못 맞힌다.",
    },
    {
      id: "nonce-reuse", t: "같은 k 로 두 번 답하면 비밀 x 가 풀린다",
      key: "s1 − s2 = (c1 − c2)·x. k 가 같으면 빼는 순간 사라져 ==x = Δs ÷ Δc mod q== 가 된다.",
      ex: `
기록 1   c = 3, s = 4        기록 2   c = 5, s = 7     # R 은 둘 다 9
Δs = 4 − 7 = −3 → 8          Δc = 3 − 5 = −2 → 9      # mod 11
x  = 8 × 9⁻¹ = 8 × 5 = 40 mod 11 = 7                  # 개인 키`,
      code: [
        [String.raw`c1, s1 = 3, (k + 3 * x) % q`, "→ `s1 = 4`"],
        [String.raw`c2, s2 = 5, (k + 5 * x) % q`, "같은 k 를 또 썼다. → `s2 = 7`"],
        [String.raw`inv = pow(c1 - c2, -1, q)`, "`pow(a, -1, q)` 는 mod q 역수. −2 의 역수 → `5`"],
        [String.raw`(s1 - s2) * inv % q`, "→ `7`  도청자가 x 를 꺼냈다"],
      ],
      trap: "PS3 서명 키가 이렇게 유출됐다. k 는 매번 새로, 완전히 무작위로 뽑는다.",
    },
    {
      id: "fiat-shamir", t: "질문을 해시로 바꾸면 서명이 된다",
      key: "Victor 대신 ==c = H(R, 메시지) mod q== 로 질문을 만든다(피아트-샤미르). 혼자 만들고 누구나 검증하는 서명이다.",
      ex: `
TH8(09, 41) = 40 = 64,   c = 64 mod 11 = 9     # R = 9, 메시지 'A'
s = 5 + 9 × 7 = 68 mod 11 = 2      서명 = (R 9, s 2)
검증  2^2 = 4,   9 × 13^9 = 9 × 3 = 27 mod 23 = 4   →  통과`,
      code: [
        [String.raw`import hashlib`, ""],
        [String.raw`def H(R, msg):
    dg = hashlib.sha256(bytes([R]) + msg).digest()
    return int.from_bytes(dg, "big") % q`, "`bytes([R])` 는 정수 R 을 1바이트로. R ‖ 메시지를 해시"],
        [String.raw`cA = H(R, b"A")`, "→ `3`  SHA-256 이라 TH8 의 9 와 다르다"],
        [String.raw`sA = (k + cA * x) % q`, "서명 = (R, sA). → `sA = 4`"],
        [String.raw`pow(g, sA, p) == R * pow(Y, H(R, b"A"), p) % p`, "누구나 다시 해시해 검증. → `True`"],
        [String.raw`pow(g, sA, p) == R * pow(Y, H(R, b"B"), p) % p`, "메시지를 B 로 바꾸면 c 가 달라진다. → `False`"],
      ],
      trap: "해시에 R 을 빼고 메시지만 넣으면 cheat 모듈의 사기가 다시 가능해진다.",
    },
    {
      id: "ed25519", t: "Ed25519 는 k 를 메시지에서 뽑아 재사용 사고를 막는다",
      key: "Ed25519 는 슈노어 서명을 타원곡선으로 옮긴 것이다. k 를 ==개인 키와 메시지의 해시==로 만들어 같은 메시지면 같은 서명이 나온다.",
      ex: `
서명 64바이트 = R 32바이트 ‖ s 32바이트     # 슈노어의 (R, s)
같은 메시지 두 번   →  서명이 같다          # k 가 결정적
다른 메시지         →  R 이 다르다          # k 도 다르다`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric import ed25519`, "서명 도구. 키 클래스는 `ed25519.Ed25519PrivateKey`"],
        [String.raw`sk = ed25519.Ed25519PrivateKey.generate()`, "→ 매번 다른 개인 키"],
        [String.raw`a, b = sk.sign(b"A"), sk.sign(b"A")`, "같은 메시지를 두 번 서명"],
        [String.raw`a == b`, "→ `True`  ECDSA 와 다르다"],
        [String.raw`a[:32] == sk.sign(b"B")[:32]`, "앞 32바이트가 R. → `False`  메시지가 다르면 k 도 다르다"],
      ],
      trap: "난수 생성기가 고장 나도 k 가 겹치지 않는다. 새 시스템이 Ed25519 를 즐겨 쓰는 이유다.",
    },
  ],
});
