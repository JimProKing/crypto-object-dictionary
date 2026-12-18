/* 그룹: 해시와 인증 — 해시 함수 · MAC · HMAC · 비밀번호 해시 */

LAB.add({
  id: "hash", g: "hash", name: "해시 함수", en: "SHA-256 · hashlib",
  one: "아무 길이 입력 → 고정 길이 지문. 거꾸로는 못 간다.",
  needs: ["bytes"],
  mods: [
    {
      id: "fixed-length", t: "입력이 3바이트든 200KB든 지문은 32바이트",
      key: "SHA-256 은 무엇을 넣든 ==32바이트(256비트)== 지문을 낸다. 16진수로는 64글자다.",
      ex: `
TH8(CAT)                 →  F4            # 장난감: 1바이트 지문
SHA-256(b"CAT")          →  32바이트
SHA-256(b"hi" × 100000)  →  32바이트      # 200,000바이트 → 32바이트`,
      code: [
        [String.raw`import hashlib`, "해시 함수 모음(표준 라이브러리)"],
        [String.raw`d = hashlib.sha256(b"CAT").digest()`, "3바이트 → 32바이트. `.digest()` 는 바이트로"],
        [String.raw`len(d), len(d.hex())`, "→ `(32, 64)`  32바이트 = 16진수 64글자"],
        [String.raw`hashlib.sha256(b"CAT").hexdigest()[:16]`, "→ `'15b89a569474240a'`  `.hexdigest()` 는 바로 16진수 글자로"],
        [String.raw`len(hashlib.sha256(b"hi" * 100_000).digest())`, "→ `32`  200,000바이트 → 32바이트"],
      ],
      trap: "해시는 압축이 아니다. 32바이트에서 원래 200KB 를 되살릴 방법은 없다.",
    },
    {
      id: "integrity", t: "지문이 같으면 같은 데이터다",
      key: "같은 입력은 ==언제나 같은 지문==이 된다. 내려받은 파일의 지문을 공개된 지문과 비교하면 1비트 변조도 잡힌다.",
      ex: `
배포자 공개:   SHA-256(installer-v1.0)          →  지문 P
내려받은 파일: SHA-256(installer-v1.0)          →  P     일치
변조된 파일:   SHA-256(installer-v1.0+malware)  →  P 아님`,
      code: [
        [String.raw`published = hashlib.sha256(b"installer-v1.0").hexdigest()`, "배포 페이지에 적힌 지문"],
        [String.raw`hashlib.sha256(b"installer-v1.0").hexdigest() == published`, "→ `True`  같은 입력, 같은 지문"],
        [String.raw`hashlib.sha256(b"installer-v1.0+malware").hexdigest() == published`, "→ `False`"],
      ],
      trap: "해시에는 키가 없다. 공격자가 파일과 공개 지문을 함께 바꾸면 못 잡는다. 그래서 MAC·서명이 있다.",
    },
    {
      id: "avalanche", t: "입력 1비트를 바꾸면 지문의 절반이 바뀐다",
      key: "눈사태 효과다. `T`(54) → `U`(55) 는 1비트 차이인데 ==256비트 중 절반쯤==이 뒤집힌다. 비슷한 입력에서 비슷한 지문이 나오지 않는다.",
      ex: `
CAT → CAU   54 → 55        # 입력 1비트 차이
XOR 체크섬:  56 → 57        # 출력도 1비트. 그대로 비친다
TH8:  CAT F4 · CAP 6F       # 8비트 중 5비트
SHA-256:  CAT · CAU         # 256비트 중 146비트 (약 절반)`,
      code: [
        [String.raw`a = hashlib.sha256(b"CAT").digest()`, ""],
        [String.raw`b = hashlib.sha256(b"CAU").digest()`, "마지막 글자만 1비트 다르다"],
        [String.raw`a.hex()[:8], b.hex()[:8]`, "→ `('15b89a56', 'e956df83')`  앞부분부터 딴판"],
        [String.raw`x = int.from_bytes(a, "big") ^ int.from_bytes(b, "big")`, "32바이트를 정수로 바꿔 XOR. 1 인 자리 = 다른 비트"],
        [String.raw`bin(x).count("1")`, "→ `146`  256비트 중 146비트가 다르다"],
      ],
      trap: "지문이 '조금' 다르면 입력도 '조금' 다르겠다는 추측은 틀린다. 지문의 거리는 입력에 대해 아무것도 말하지 않는다.",
    },
    {
      id: "blocks", t: "해시는 블록을 하나씩 삼키며 상태를 넘긴다",
      key: "메시지를 블록으로 잘라 차례로 압축하고, 마지막 블록에 ==길이==를 넣는다(머클-담고르). 그래서 `update()` 로 나눠 넣어도 지문이 같다.",
      ex: `
TH8(CAT):  블록 43 41 54 03          # 마지막 03 은 길이
h  5A →C→ D3 →A→ EA →T→ 01 →03→ F4
SHA-256:   64바이트 블록, 32바이트 상태를 넘겨 가며`,
      code: [
        [String.raw`h = hashlib.sha256()`, "빈 상태에서 시작"],
        [String.raw`h.update(b"C")`, "한 조각 삼키기"],
        [String.raw`h.update(b"AT")`, "이어서 삼키기. 큰 파일도 이렇게 조각조각 넣는다"],
        [String.raw`h.digest() == hashlib.sha256(b"CAT").digest()`, "→ `True`  한 번에 넣은 것과 같다"],
        [String.raw`h.block_size, h.digest_size`, "→ `(64, 32)`  블록 64바이트, 지문 32바이트"],
      ],
      trap: "출력이 곧 마지막 상태라서, 지문에서 계산을 '이어 달릴' 수 있다. MAC 의 길이 확장 공격이 여기서 나온다.",
    },
    {
      id: "preimage", t: "지문에서 입력으로 가는 길은 넣어 보기뿐이다",
      key: "역상 저항성: 지문만 보고 입력을 찾는 식이 없다. 하지만 ==입력 후보가 적으면== 전부 넣어 보면 된다.",
      ex: `
F4  →  ?                       # TH8 을 거꾸로 돌리는 식은 없다
대문자 3글자:  26^3 = 17,576개   →  전부 넣어 보면 금방
16바이트 난수: 2^128개          →  못 찾는다`,
      code: [
        [String.raw`target = hashlib.sha256(b"DOG").digest()`, "공격자가 본 지문"],
        [String.raw`AZ = [bytes([c]) for c in range(65, 91)]`, "`b'A'` ~ `b'Z'` 26개"],
        [String.raw`hit = next(a + b + c for a in AZ for b in AZ for c in AZ
           if hashlib.sha256(a + b + c).digest() == target)`, "17,576개를 차례로 넣다가 맞는 첫 값에서 멈춘다"],
        [String.raw`hit`, "→ `b'DOG'`  일방향 함수인데도 풀렸다"],
      ],
      trap: "짧은 비밀번호를 SHA-256 으로 저장해도 이렇게 풀린다. 그래서 비밀번호 해시가 따로 있다.",
    },
    {
      id: "collision", t: "지문이 짧으면 충돌은 금방 나온다",
      key: "지문이 n비트면 약 ==2^(n/2) 번==만 해시해 보면 겹치는 쌍이 나온다(생일 역설). SHA-256 은 그 수가 2^128 이다.",
      ex: `
TH8(CAT) = F4 = TH8(TAP)          # 8비트 → 256칸뿐
지문  8비트  →  약 16번에 충돌
지문 16비트  →  약 256번
지문 256비트 →  약 2^128번         # 출력 길이의 절반이 보안 강도`,
      code: [
        [String.raw`seen, i = {}, 0`, "본 지문 → 입력 번호"],
        [String.raw`while True:
    d = hashlib.sha256(str(i).encode()).digest()[:2]
    if d in seen:
        break
    seen[d] = i
    i += 1`, "`[:2]` 로 앞 2바이트(16비트)만 지문으로. 처음 겹칠 때까지"],
        [String.raw`seen[d], i`, "→ `(157, 251)`  252번째 입력에서 처음 겹쳤다"],
        [String.raw`hashlib.sha256(b"157").digest()[:2].hex()`, "→ `'c75d'`  `b'251'` 도 앞 2바이트가 `c75d`"],
      ],
      trap: "MD5·SHA-1 은 실제 충돌이 이미 만들어졌다. 새 코드에서 쓰지 않는다.",
    },
    {
      id: "family", t: "SHA-256 · SHA3-256 · BLAKE2b 는 같은 자리에 꽂는 부품이다",
      key: "셋 다 32바이트 지문을 낼 수 있고 지금 안전하다. ==SHA-3 은 내부 구조가 달라== 길이 확장 공격이 안 통한다.",
      ex: `
SHA-256    머클-담고르   64바이트 블록     # 가장 흔하다
SHA3-256   스펀지        출력 ≠ 전체 상태  # 길이 확장 안 됨
BLAKE2b    빠르다        키를 넣어 MAC 으로도 쓴다
MD5 · SHA-1  →  충돌이 나왔다. 금지`,
      code: [
        [String.raw`hashlib.sha3_256(b"CAT").hexdigest()[:16]`, "→ `'029dc7b61b0be72f'`  3바이트 → 32바이트"],
        [String.raw`hashlib.blake2b(b"CAT", digest_size=32).hexdigest()[:16]`, "→ `'7a5c17595c98ded5'`  지문 길이를 고를 수 있다"],
        [String.raw`hashlib.blake2b(b"CAT").digest_size`, "→ `64`  기본은 64바이트"],
        [String.raw`"sha3_256" in hashlib.algorithms_guaranteed`, "→ `True`  어느 파이썬에나 있다"],
      ],
      trap: "알고리즘마다 지문이 다르다. 비교할 땐 어떤 해시로 만든 지문인지부터 맞춘다.",
    },
  ],
});

LAB.add({
  id: "mac", g: "hash", name: "MAC · HMAC", en: "hmac.new · compare_digest",
  one: "비밀 키를 가진 쪽만 만들 수 있는 지문. 변조와 사칭을 잡는다.",
  needs: ["hash"],
  mods: [
    {
      id: "tag", t: "MAC 은 키가 있어야 만들 수 있는 지문이다",
      key: "(키, 메시지) → ==태그==. 해시는 누구나 다시 계산하지만, 태그는 키를 아는 쪽만 만든다. 메시지와 태그를 함께 보낸다.",
      ex: `
해시   TH8(P5)              →  누구나 계산
MAC    HMAC-TH8(키 S, P5)   →  80         # 키를 아는 쪽만
통신로에 흐르는 것:  (P5, 80)`,
      code: [
        [String.raw`import hashlib, hmac, secrets`, "`hmac` 은 표준 라이브러리"],
        [String.raw`key = secrets.token_bytes(32)`, "→ 매번 다른 32바이트. 서버만 안다"],
        [String.raw`tag = hmac.new(key, b"user=alice", hashlib.sha256).digest()`, "(키, 메시지, 해시 종류) → 태그"],
        [String.raw`len(tag)`, "→ `32`  10바이트 메시지 → 32바이트 태그"],
        [String.raw`hmac.new(b"guess", b"user=alice", hashlib.sha256).digest() == tag`, "→ `False`  키가 다르면 태그도 다르다"],
      ],
      trap: "MAC 은 내용을 숨기지 않는다. 메시지는 평문 그대로 보인다.",
    },
    {
      id: "verify", t: "검증은 다시 계산해서 비교하는 것이다",
      key: "받는 쪽도 같은 키로 태그를 다시 만들어 ==받은 태그와 비교==한다. 키 없는 공격자는 바꾼 메시지에 맞는 태그를 못 만든다.",
      ex: `
(user=alice, 태그)     →  다시 계산 = 태그   →  통과
(user=admin, 태그)     →  다시 계산 ≠ 태그   →  거부
(user=admin, SHA-256)  →  키가 없는 흉내     →  거부`,
      code: [
        [String.raw`def verify(msg, tag):
    mine = hmac.new(key, msg, hashlib.sha256).digest()
    return hmac.compare_digest(mine, tag)`, "같은 키로 다시 계산해 비교"],
        [String.raw`verify(b"user=alice", tag)`, "→ `True`"],
        [String.raw`verify(b"user=admin", tag)`, "→ `False`  메시지만 바꿨다"],
        [String.raw`verify(b"user=admin", hashlib.sha256(b"user=admin").digest())`, "→ `False`  키 없이 해시로 흉내"],
      ],
      trap: "태그를 따로 안 보내고 해시만 붙이면 공격자가 메시지와 해시를 함께 바꾼다.",
    },
    {
      id: "length-extension", t: "해시(키 ‖ 메시지)는 태그에서 이어 달려 위조된다",
      key: "머클-담고르 해시는 ==출력이 곧 내부 상태==다. 태그를 시작 상태로 놓고 블록을 더 압축하면 키 없이 더 긴 메시지의 태그가 나온다.",
      ex: `
서버:  TH8(53 50 35 03)         →  DB     # 키 S, 메시지 P5, 길이 3
공격:  DB 에서 30, 05 를 압축    →  F2     # 키를 한 번도 안 썼다
서버:  TH8(53 50 35 03 30 05)   →  F2     # 위조 메시지 P5 03 0 통과`,
      code: [
        [String.raw`S = [12, 5, 6, 11, 9, 0, 10, 13, 3, 14, 15, 8, 4, 7, 1, 2]`, "PRESENT 4비트 S-box"],
        [String.raw`sb = lambda x: S[x >> 4] << 4 | S[x & 15]`, "앞 글자, 뒤 글자를 각각 치환"],
        [String.raw`mix = lambda x: (x & 15) << 4 | (x >> 4 ^ x & 15)`, "섞기: 뒤 글자를 앞으로, 뒤에는 앞⊕뒤"],
        [String.raw`def th8(blocks, h=0x5A):
    for m in blocks:
        h = mix(sb(mix(sb(h ^ m)))) ^ h
    return h`, "TH8 압축. `h=` 로 시작 상태를 바꿀 수 있다"],
        [String.raw`H = lambda data: th8(list(data) + [len(data)])`, "마지막 블록에 길이를 붙인 TH8"],
        [String.raw`hex(H(b"SP5"))`, "→ `'0xdb'`  순진한 MAC: 키 S 를 앞에 붙여 해시"],
        [String.raw`forged = b"P5\x03" + b"0"`, "옛 길이 03 이 끼어든 위조 메시지"],
        [String.raw`hex(th8([0x30, 5], h=0xDB)), hex(H(b"S" + forged))`, "→ `('0xf2', '0xf2')`  공격자 값 = 서버 값"],
      ],
      trap: "SHA-256(키 ‖ 메시지) 도 같은 이유로 뚫린다. 직접 짜지 말고 HMAC 을 쓴다.",
    },
    {
      id: "hmac", t: "HMAC 은 키를 안쪽과 바깥쪽에 두 번 넣는다",
      key: "HMAC(K, M) = H((K⊕5C) ‖ H((K⊕36) ‖ M)). ==바깥 해시가 안쪽 상태를 덮어== 이어 달리기를 막는다.",
      ex: `
안쪽 키  53 ⊕ 36  →  65        바깥 키  53 ⊕ 5C  →  0F
안쪽:  TH8(65 50 35)  →  6E      # 밖으로 안 나간다
바깥:  TH8(0F 6E)     →  80      # 이것이 태그`,
      fig: `<svg viewBox="0 0 560 120" width="560" style="max-width:100%" font-size="13" fill="none" stroke="currentColor">
<rect x="10" y="10" width="70" height="28"/><text x="45" y="29" text-anchor="middle" fill="currentColor" stroke="none">K⊕36</text>
<rect x="80" y="10" width="100" height="28"/><text x="130" y="29" text-anchor="middle" fill="currentColor" stroke="none">메시지 M</text>
<path d="M180 24h40"/><rect x="220" y="10" width="40" height="28"/><text x="240" y="29" text-anchor="middle" fill="currentColor" stroke="none">H</text>
<path d="M260 24h40"/><text x="305" y="29" fill="currentColor" stroke="none">안쪽 해시 (숨김)</text>
<path d="M340 38v22H130v22" stroke-dasharray="4 3"/>
<rect x="10" y="82" width="70" height="28"/><text x="45" y="101" text-anchor="middle" fill="currentColor" stroke="none">K⊕5C</text>
<rect x="80" y="82" width="100" height="28"/><text x="130" y="101" text-anchor="middle" fill="currentColor" stroke="none">안쪽 해시</text>
<path d="M180 96h40"/><rect x="220" y="82" width="40" height="28"/><text x="240" y="101" text-anchor="middle" fill="currentColor" stroke="none">H</text>
<path d="M260 96h40"/><text x="305" y="101" fill="currentColor" stroke="none">태그</text>
</svg>`,
      code: [
        [String.raw`k = key.ljust(64, b"\0")`, "32바이트 키 → 64바이트(블록 크기). 뒤를 0 으로 채움"],
        [String.raw`ipad = bytes(b ^ 0x36 for b in k)`, "안쪽 키 = K ⊕ 36 36 36 …"],
        [String.raw`opad = bytes(b ^ 0x5C for b in k)`, "바깥 키 = K ⊕ 5C 5C 5C …"],
        [String.raw`inner = hashlib.sha256(ipad + b"user=alice").digest()`, "74바이트 → 32바이트"],
        [String.raw`outer = hashlib.sha256(opad + inner).digest()`, "96바이트 → 32바이트"],
        [String.raw`outer == tag`, "→ `True`  `hmac.new` 가 하는 일이 정확히 이 두 번의 해시"],
      ],
      trap: "블록 크기(64바이트)보다 긴 키는 먼저 해시해서 줄인다. 직접 짜면 이런 데서 틀린다.",
    },
    {
      id: "hmac-vs-extension", t: "같은 이어 달리기가 HMAC 에선 빗나간다",
      key: "공격자가 이어 달린 것은 바깥 해시다. 바깥 해시의 입력은 메시지가 아니라 ==(바깥 키, 안쪽 해시)==라서 덧붙여도 다른 메시지의 태그가 안 된다.",
      ex: `
HMAC-TH8(S, P5)                 →  80
공격:  80 에서 30, 05 를 압축    →  BC
서버:  HMAC-TH8(S, P5 03 0)     →  BF     # BC ≠ BF, 거부`,
      code: [
        [String.raw`def hmac_th8(k, msg):
    inner = H(bytes([k ^ 0x36]) + msg)
    return H(bytes([k ^ 0x5C, inner]))`, "앞 모듈의 TH8 로 만든 장난감 HMAC"],
        [String.raw`hex(hmac_th8(0x53, b"P5"))`, "→ `'0x80'`  키 S = 53"],
        [String.raw`hex(th8([0x30, 5], h=0x80))`, "→ `'0xbc'`  공격자가 이어 달린 값"],
        [String.raw`hex(hmac_th8(0x53, forged))`, "→ `'0xbf'`  서버가 계산한 값. 다르다"],
      ],
      trap: "HMAC 이 해시를 두 번 돌리는 건 낭비가 아니라 이 공격을 막는 장치다.",
    },
    {
      id: "constant-time", t: "태그 비교는 `==` 가 아니라 `compare_digest` 로 한다",
      key: "앞에서부터 비교하다 ==틀리면 바로 멈추는== 코드는 걸린 시간으로 몇 바이트가 맞았는지 흘린다. `compare_digest` 는 늘 끝까지 본다.",
      ex: `
진짜 태그    80 3A 9C …
추측  00 …       →  1바이트 보고 멈춤
추측  80 00 …    →  2바이트 보고 멈춤     # 오래 걸리면 앞이 맞았다
한 바이트씩 256번이면 맞힌다  →  32바이트도 약 8,192번`,
      code: [
        [String.raw`def naive_eq(a, b):
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            return False, i + 1
    return True, len(a)`, "틀린 곳에서 멈춘다. 몇 바이트를 봤는지 함께 돌려준다"],
        [String.raw`g1 = bytes([tag[0] ^ 1]) + bytes(31)`, "첫 바이트부터 틀린 추측"],
        [String.raw`g2 = tag[:1] + bytes([tag[1] ^ 1]) + bytes(30)`, "첫 바이트는 맞힌 추측"],
        [String.raw`naive_eq(tag, g1), naive_eq(tag, g2)`, "→ `((False, 1), (False, 2))`  일한 양이 다르다 = 시간이 샌다"],
        [String.raw`hmac.compare_digest(tag, g1), hmac.compare_digest(tag, g2)`, "→ `(False, False)`  틀린 위치와 상관없이 같은 시간"],
      ],
      trap: "`mine == tag` 도 바이트열 비교라 앞에서부터 보다 멈춘다. 태그·토큰 비교엔 쓰지 않는다.",
    },
    {
      id: "replay", t: "MAC 은 재전송을 못 막는다",
      key: "(P5, 80) 을 그대로 한 번 더 보내면 ==태그가 여전히 맞아서== 통과한다. 메시지에 번호나 시각을 넣고 본 번호를 기억해야 한다.",
      ex: `
(P5, 80)       →  통과
P9 로 변조     →  HMAC(P9) = BB ≠ 80  →  거부
(P5, 80) 다시  →  통과                 # 같은 지급이 두 번`,
      code: [
        [String.raw`seen = set()`, "처리한 메시지 기록"],
        [String.raw`def accept(msg, tag):
    if not verify(msg, tag) or msg in seen:
        return False
    seen.add(msg)
    return True`, "태그가 맞고, 처음 보는 메시지일 때만 받는다"],
        [String.raw`m = b"pay=5;n=1"`, "메시지 안에 일련번호 n"],
        [String.raw`t = hmac.new(key, m, hashlib.sha256).digest()`, ""],
        [String.raw`accept(m, t), accept(m, t)`, "→ `(True, False)`  두 번째는 재전송이라 거부"],
      ],
      trap: "번호를 메시지 밖에 두면 공격자가 번호만 바꾼다. 번호도 태그가 덮는 범위 안에 넣는다.",
    },
  ],
});

LAB.add({
  id: "password-hash", g: "hash", name: "비밀번호 해시", en: "scrypt · PBKDF2 · Argon2id",
  one: "솔트를 붙이고 일부러 느리게 만든 해시. DB 가 새도 대입을 비싸게 한다.",
  needs: ["hash"],
  mods: [
    {
      id: "same-hash", t: "솔트 없이 해시하면 같은 비밀번호가 DB 에서 겹친다",
      key: "해시는 결정적이라 ==같은 비밀번호 → 같은 해시==다. 비밀번호는 몰라도 누구와 누가 같은지는 보인다.",
      ex: `
alice   GO  →  TH8  →  F2
bob     GO  →  TH8  →  F2       # 다시 계산할 필요도 없다
한 명이 풀리면 F2 인 사람이 전부 풀린다`,
      code: [
        [String.raw`import hashlib`, ""],
        [String.raw`db = {"alice": hashlib.sha256(b"GO").hexdigest(),
      "bob": hashlib.sha256(b"GO").hexdigest()}`, "사용자 → 해시. 비밀번호 대신 해시만 저장"],
        [String.raw`db["alice"] == db["bob"]`, "→ `True`"],
      ],
      trap: "해시만 저장했으니 안전하다는 착각. 빠른 해시는 후보를 넣어 보는 공격에 금방 풀린다.",
    },
    {
      id: "table", t: "흔한 비밀번호 표를 미리 만들면 찾기만 하면 된다",
      key: "사람이 고르는 비밀번호는 후보가 적다. 해시 → 비밀번호 표를 ==한 번 만들어 두면== 모든 사이트, 모든 사용자에게 쓴다.",
      ex: `
GO F2   HI 8A   IT 0C   ME 3D          # 공격자가 미리 만든 표
OK D5   ON 9D   UP 0A   WE CE
유출: carol 0A  →  UP
유출: alice F2  →  GO`,
      code: [
        [String.raw`words = [b"GO", b"HI", b"IT", b"ME", b"OK", b"ON", b"UP", b"WE"]`, ""],
        [String.raw`table = {hashlib.sha256(w).hexdigest(): w for w in words}`, "해시 → 비밀번호 사전(딕셔너리 컴프리헨션)"],
        [String.raw`table[hashlib.sha256(b"UP").hexdigest()]`, "→ `b'UP'`  carol 의 유출 해시를 찾기만 했다"],
        [String.raw`table[db["alice"]]`, "→ `b'GO'`"],
      ],
      trap: "레인보 테이블은 수십 GB 지만 한 번 만들면 끝이다. 계산이 아니라 찾기라서 빠르다.",
    },
    {
      id: "salt", t: "솔트는 사용자마다 다른 공개 난수다",
      key: "비밀번호 앞에 무작위 솔트를 붙여 해시하고 ==솔트는 해시 옆에 그대로== 둔다. 같은 비밀번호가 다른 해시가 되고 미리 만든 표는 쓸모없어진다.",
      ex: `
alice  솔트 17 + GO  →  86
bob    솔트 2A + GO  →  49        # 같은 비밀번호, 다른 해시
표에 86, 49 가 없다
솔트 1바이트 → 표 256개 · 16바이트 → 표 2^128개`,
      code: [
        [String.raw`import secrets`, ""],
        [String.raw`salt_a, salt_b = secrets.token_bytes(16), secrets.token_bytes(16)`, "→ 매번 다른 16바이트 둘. 튜플 풀기로 한 번에"],
        [String.raw`ha = hashlib.sha256(salt_a + b"GO").hexdigest()`, "16 + 2바이트 → 32바이트"],
        [String.raw`ha == hashlib.sha256(salt_b + b"GO").hexdigest()`, "→ `False`  같은 GO 인데 다르다"],
        [String.raw`ha in table`, "→ `False`  미리 만든 표에 없다"],
      ],
      trap: "솔트는 비밀이 아니다. 숨기려는 게 아니라 사용자마다 해시 함수를 다르게 만드는 것이다.",
    },
    {
      id: "fast-is-bad", t: "솔트가 있어도 빠른 해시는 한 사람씩 금방 풀린다",
      key: "공격자는 유출된 솔트를 붙여 후보를 ==처음부터 넣어 본다==. SHA-256 은 1초에 수십억 번이 돌아서 이 대입이 싸다.",
      ex: `
유출:  솔트 17, 해시 86
후보:  AA, AB, … , GO          # 대문자 2글자 676개
17 + 후보  →  TH8  →  86 이 나올 때까지`,
      code: [
        [String.raw`AZ = [bytes([c]) for c in range(65, 91)]`, "`b'A'` ~ `b'Z'`"],
        [String.raw`hit = next(a + b for a in AZ for b in AZ
           if hashlib.sha256(salt_a + a + b).hexdigest() == ha)`, "유출된 솔트를 붙여 676개를 차례로"],
        [String.raw`hit`, "→ `b'GO'`  솔트가 있어도 풀렸다"],
      ],
      trap: "솔트는 미리 만든 표를 막을 뿐, 한 사람을 겨냥한 대입은 못 막는다. 그래서 느리게 만든다.",
    },
    {
      id: "iterations", t: "반복으로 후보 하나를 시험하는 값을 비싸게 만든다",
      key: "해시를 수십만 번 반복한다. 정상 사용자는 로그인 때 ==한 번== 내는 비용이지만 공격자는 ==후보마다== 낸다.",
      ex: `
1회  TH8(17 47 4F)  →  86
2회  TH8(86)        →  CB
3회  TH8(CB)        →  9E           # 이 값을 저장한다
후보 1개당 압축:  솔트 없음 3 · +1회 4 · +3회 8 · +1000회 2002`,
      code: [
        [String.raw`dk = hashlib.pbkdf2_hmac("sha256", b"GO", salt_a, 1000)`, "HMAC-SHA256 을 1000번 반복. 실제 권장은 60만 번 이상"],
        [String.raw`len(dk)`, "→ `32`  2바이트 비밀번호 → 32바이트"],
        [String.raw`import time`, ""],
        [String.raw`t = time.perf_counter()
hashlib.pbkdf2_hmac("sha256", b"GO", salt_a, 100_000)
slow = time.perf_counter() - t`, "10만 번 반복에 걸린 초. → 매번 다름"],
        [String.raw`t = time.perf_counter()
hashlib.sha256(salt_a + b"GO").digest()
fast = time.perf_counter() - t`, "SHA-256 한 번에 걸린 초"],
        [String.raw`slow > 1000 * fast`, "→ `True`  후보 하나 시험하는 값이 1000배 넘게 비싸다"],
      ],
      trap: "반복 횟수는 저장해 두고 해마다 올린다. 옛 기본값 1000번은 이제 너무 적다.",
    },
    {
      id: "memory-hard", t: "scrypt 는 시간에 더해 메모리까지 요구한다",
      key: "GPU·전용 칩은 작은 계산을 수천 개 동시에 돌린다. ==메모리를 많이 쓰게== 하면 그 병렬 대입이 비싸진다.",
      ex: `
PBKDF2   반복 횟수만 조절         →  GPU 로 싸게 병렬
scrypt   n, r 로 메모리 조절       →  128 × n × r 바이트
         n = 2^14, r = 8         →  16MB 를 써야 한 번 계산`,
      code: [
        [String.raw`dk = hashlib.scrypt(b"GO", salt=salt_a, n=2**14, r=8, p=1, dklen=32)`, "n 은 2의 거듭제곱. 2바이트 → 32바이트"],
        [String.raw`128 * 2**14 * 8`, "→ `16777216`  바이트 = 16MB"],
        [String.raw`len(dk)`, "→ `32`"],
      ],
      trap: "n 을 너무 키우면 서버도 로그인마다 메모리가 모자란다. 서버 사정에 맞게 잰다.",
    },
    {
      id: "store-verify", t: "저장은 (설정, 솔트, 해시), 로그인은 다시 계산해 비교",
      key: "솔트와 비용 설정을 해시와 함께 저장해 두고, 로그인 때 ==같은 설정으로 다시 계산==한다. 틀리면 `InvalidKey` 가 난다.",
      ex: `
DB:  alice  scrypt n=2^14 r=8 p=1 · 솔트 · 해시
로그인 GO  →  다시 계산 = 저장된 해시  →  성공
로그인 NO  →  다시 계산 ≠ 저장된 해시  →  실패`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.kdf.scrypt import Scrypt`, "cryptography 패키지의 scrypt"],
        [String.raw`from cryptography.exceptions import InvalidKey`, ""],
        [String.raw`kdf = lambda: Scrypt(salt=salt_a, length=32, n=2**14, r=8, p=1)`, "객체는 한 번만 쓸 수 있어서 매번 새로 만든다"],
        [String.raw`stored = kdf().derive(b"GO")`, "가입: 32바이트를 저장"],
        [String.raw`kdf().verify(b"GO", stored)`, "→ `None`  맞으면 아무것도 안 돌려준다"],
        [String.raw`try:
    kdf().verify(b"NO", stored)
except InvalidKey:
    result = "로그인 실패"`, "틀리면 예외. `try/except` 로 받는다"],
      ],
      trap: "직접 비교할 땐 `==` 대신 `hmac.compare_digest` 를 쓴다. `verify` 는 안에서 그렇게 한다.",
    },
    {
      id: "argon2", t: "새로 만든다면 Argon2id 를 쓴다",
      key: "비밀번호 해시 대회(PHC) 우승작이다. 시간·메모리·병렬도를 따로 정하고, ==설정과 솔트까지 한 줄 문자열==로 저장한다.",
      ex: `
$argon2id$v=19$m=8192,t=1,p=1$솔트$해시
            ↑ 메모리 8MB · 반복 1 · 병렬 1  (데모 값)
권장 예:  m=19MB 이상, t=2, p=1`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.kdf.argon2 import Argon2id`, "cryptography 44 이상"],
        [String.raw`a2 = lambda: Argon2id(salt=salt_a, length=32, iterations=1,
                      lanes=1, memory_cost=8 * 1024)`, "`memory_cost` 는 KiB 단위. 8MB"],
        [String.raw`phc = a2().derive_phc_encoded(b"GO")`, "설정·솔트·해시를 한 줄 글자로"],
        [String.raw`phc[:29]`, "→ `'$argon2id$v=19$m=8192,t=1,p=1'`"],
        [String.raw`Argon2id.verify_phc_encoded(b"GO", phc)`, "→ `None`  저장된 한 줄만으로 검증. 틀리면 `InvalidKey`"],
      ],
      trap: "bcrypt 는 72바이트가 넘는 비밀번호의 뒤를 잘라 버린다. 새 코드는 Argon2id 나 scrypt 로 간다.",
    },
  ],
});
