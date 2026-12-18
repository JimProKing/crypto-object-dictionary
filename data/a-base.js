/* 그룹: 기초 재료 — 바이트와 16진수 · XOR · 나머지 연산 */

LAB.add({
  id: "bytes", g: "base", name: "바이트와 16진수", en: "bytes · hex",
  one: "암호는 글자가 아니라 바이트를 다룬다. 바이트 하나 = 16진수 두 글자.",
  needs: [],
  mods: [
    {
      id: "str-to-bytes", t: "암호 함수에 넣기 전에 글자를 바이트로 바꾼다",
      key: "해시도 암호도 ==바이트만== 받는다. 글자는 `.encode()` 로 바이트가 된다.",
      ex: `
"CAT"            →  글자 3개 (str)
"CAT".encode()   →  b"CAT"   바이트 3개 (bytes)
                 →  43 41 54  # 컴퓨터가 실제로 보는 숫자`,
      code: [
        [String.raw`s = "CAT"`, "글자열(str)"],
        [String.raw`b = s.encode()`, "글자 → 바이트. 기본은 UTF-8"],
        [String.raw`b`, "→ `b'CAT'`  앞의 `b` 는 '이건 바이트'라는 표시"],
        [String.raw`b.decode()`, "바이트 → 글자. → `'CAT'`"],
        [String.raw`assert b == b"CAT"`, "`b\"...\"` 로 바이트를 바로 적을 수도 있다"],
      ],
      trap: "`\"CAT\"` 과 `b\"CAT\"` 은 다른 타입이다. `hashlib.sha256(\"CAT\")` 은 에러가 난다.",
    },
    {
      id: "hex", t: "16진수 두 글자 = 바이트 하나 = 8비트",
      key: "바이트(0~255)를 사람이 읽기 좋게 쓴 것이 16진수다. ==두 글자가 1바이트==, 한 글자가 4비트다.",
      ex: `
C  →  67   →  0x43  →  0100 0011
A  →  65   →  0x41  →  0100 0001
T  →  84   →  0x54  →  0101 0100

b"CAT".hex()  →  "434154"   # 6글자 = 3바이트`,
      code: [
        [String.raw`b = b"CAT"`, "바이트 3개"],
        [String.raw`list(b)`, "→ `[67, 65, 84]`  바이트 하나하나는 0~255 정수"],
        [String.raw`b.hex()`, "→ `'434154'`  16진수 문자열. 글자 수 = 바이트 수 × 2"],
        [String.raw`bytes.fromhex("434154")`, "거꾸로 16진수 → 바이트. → `b'CAT'`"],
        [String.raw`f"{0x43:08b}"`, "→ `'01000011'`  `:08b` 는 '2진수 8자리로'"],
      ],
      trap: "`\"434154\"` 은 6바이트짜리 글자열이다. 3바이트가 필요하면 `bytes.fromhex` 를 거친다.",
    },
    {
      id: "utf8", t: "한글 한 글자는 3바이트",
      key: "UTF-8 에서 영문은 1바이트, 한글은 ==3바이트==다. 길이 계산은 글자 수가 아니라 바이트 수로 한다.",
      ex: `
"A".encode()   →  41          1바이트
"한".encode()  →  ED 95 9C    3바이트
len("한")      →  1           # 글자 수
len("한".encode()) →  3       # 바이트 수`,
      code: [
        [String.raw`"한".encode()`, "→ `b'\\xed\\x95\\x9c'`  `\\x` 뒤 두 글자가 바이트 하나"],
        [String.raw`len("한"), len("한".encode())`, "→ `(1, 3)`  글자 1개, 바이트 3개"],
        [String.raw`"한".encode().hex()`, "→ `'ed959c'`"],
      ],
      trap: "블록 크기·키 길이는 늘 바이트 단위다. `len(문자열)` 로 재면 한글에서 틀린다.",
    },
    {
      id: "int-bytes", t: "바이트 묶음은 큰 정수 하나로 볼 수 있다",
      key: "RSA·DH 는 바이트를 ==정수로 바꿔서== 계산한다. `int.from_bytes` 와 `to_bytes` 가 그 다리다.",
      ex: `
b"CAT"  =  43 41 54
        =  0x434154
        =  4407636            # 정수 하나

01 00  →  big: 256    little: 1   # 어느 쪽이 큰 자리인가`,
      code: [
        [String.raw`n = int.from_bytes(b"CAT", "big")`, "앞 바이트가 큰 자리(big-endian). → `4407636`"],
        [String.raw`n.to_bytes(3, "big")`, "정수 → 3바이트. → `b'CAT'`"],
        [String.raw`int.from_bytes(b"\x01\x00", "big")`, "→ `256`"],
        [String.raw`int.from_bytes(b"\x01\x00", "little")`, "→ `1`  뒤 바이트가 큰 자리"],
      ],
      trap: "보내는 쪽과 받는 쪽의 바이트 순서(big/little)가 다르면 같은 바이트가 다른 수가 된다.",
    },
    {
      id: "random-bytes", t: "키는 글자가 아니라 무작위 바이트다",
      key: "키는 사람이 고른 단어가 아니라 `secrets` 가 뽑은 ==무작위 바이트==다. 16바이트 = 128비트 키.",
      ex: `
나쁜 키:  b"password1234abcd"   # 16바이트지만 추측 가능
좋은 키:  9f 3c 07 e1 …  (16개) # 2^128 가지 중 하나`,
      code: [
        [String.raw`import secrets`, "암호용 난수(표준 라이브러리)"],
        [String.raw`key = secrets.token_bytes(16)`, "→ 매번 다른 16바이트 = 128비트"],
        [String.raw`len(key), len(key.hex())`, "→ `(16, 32)`  16바이트 = 16진수 32글자"],
        [String.raw`secrets.token_hex(16)`, "바로 16진수 문자열로. → 매번 다른 32글자"],
      ],
      trap: "`random` 모듈은 키에 쓰면 안 된다. 출력 몇 개로 다음 값을 맞힐 수 있다(난수 객체).",
    },
    {
      id: "base64", t: "Base64 는 암호가 아니라 포장지다",
      key: "바이트를 ==글자 64종==으로 바꿔 텍스트 칸(JSON, 이메일, PEM)에 싣는 방법이다. 키 없이 누구나 되돌린다.",
      ex: `
b"CAT"        →  "Q0FU"       # 3바이트 → 4글자
00 01 02 03   →  "AAECAw=="   # 4바이트 → 8글자, = 은 채움`,
      code: [
        [String.raw`import base64`, ""],
        [String.raw`base64.b64encode(b"CAT")`, "→ `b'Q0FU'`  3바이트가 4글자. 크기 약 4/3배"],
        [String.raw`base64.b64decode("Q0FU")`, "→ `b'CAT'`  키 없이 바로 풀린다"],
        [String.raw`base64.b64encode(bytes(range(4)))`, "`bytes(range(4))` 는 `00 01 02 03`. → `b'AAECAw=='`"],
      ],
      trap: "Base64 로 바꾼 비밀번호는 암호화된 게 아니다. 그냥 보이는 모양만 바뀐 것이다.",
    },
  ],
});

LAB.add({
  id: "xor", g: "base", name: "XOR", en: "XOR · ^ · ⊕",
  one: "같으면 0, 다르면 1. 같은 값을 두 번 XOR 하면 원래대로 돌아온다.",
  needs: ["bytes"],
  mods: [
    {
      id: "bit-rule", t: "XOR 은 자리마다 같으면 0, 다르면 1 이다",
      key: "두 수를 2진수로 세워 놓고 ==자리마다== 비교한다. 자기 자신과 XOR 하면 0, 0 과 XOR 하면 그대로다.",
      ex: `
  0100 0011   43   C
⊕ 0100 0001   41   A
= 0000 0010   02        # 다른 자리 하나만 1

16진수는 한 글자씩:  3C ⊕ 51  →  3⊕5=6, C⊕1=D  →  6D`,
      code: [
        [String.raw`0x43 ^ 0x41`, "→ `2`  파이썬의 `^` 가 XOR(거듭제곱이 아니다)"],
        [String.raw`f"{0x43 ^ 0x41:08b}"`, "→ `'00000010'`  2진수 8자리로 보기"],
        [String.raw`0x43 ^ 0x43, 0x43 ^ 0`, "→ `(0, 67)`  자기 자신과는 0, 0 과는 그대로"],
        [String.raw`hex(0x3C ^ 0x51)`, "→ `'0x6d'`  앞 글자끼리, 뒤 글자끼리 따로 해도 같다"],
        [String.raw`bin(0x43 ^ 0x41).count("1")`, "→ `1`  XOR 의 1 개수 = 서로 다른 비트 수"],
      ],
      trap: "`2 ^ 3` 은 8 이 아니라 1 이다. 거듭제곱은 `**` 또는 `pow` 다.",
    },
    {
      id: "self-inverse", t: "같은 키를 두 번 XOR 하면 평문이 돌아온다",
      key: "(평문 ⊕ 키) ⊕ 키 = 평문. 그래서 ==암호화와 복호화가 같은 연산==이다. 바이트열은 한 바이트씩 짝지어 XOR 한다.",
      ex: `
평문   H  I   →  48 49
키            →  A7 3E
암호문        →  EF 77      # 48⊕A7, 49⊕3E
암호문 ⊕ 키   →  48 49  =  HI`,
      code: [
        [String.raw`def xor(a, b):
    return bytes(x ^ y for x, y in zip(a, b))`, "`zip` 으로 바이트를 하나씩 짝지어 XOR, 다시 `bytes` 로 묶는다"],
        [String.raw`key = bytes.fromhex("a73e")`, "2바이트 키"],
        [String.raw`ct = xor(b"HI", key)`, "2바이트 → 2바이트. 길이가 그대로다"],
        [String.raw`ct.hex()`, "→ `'ef77'`"],
        [String.raw`xor(ct, key)`, "→ `b'HI'`  같은 키로 한 번 더 = 복호화"],
      ],
      trap: "`zip` 은 짧은 쪽에 맞춰 멈춘다. 키가 평문보다 짧으면 뒤가 조용히 잘린다.",
    },
    {
      id: "one-time-pad", t: "키가 평문만큼 길고 무작위이고 한 번만 쓰이면 못 깬다",
      key: "일회용 패드다. 암호문 하나에 ==어떤 평문이든 맞는 키가 하나씩== 있어서, 키를 모르면 고를 수가 없다.",
      ex: `
암호문 EF 77
  키가 A7 3E 라면  →  HI
  키가 A1 38 라면  →  NO        # 둘 다 똑같이 그럴듯하다
조건 셋:  키 길이 = 평문 길이 · 완전 무작위 · 딱 한 번`,
      code: [
        [String.raw`import secrets`, ""],
        [String.raw`pad = secrets.token_bytes(len(b"HI"))`, "→ 매번 다른 2바이트. 평문과 같은 길이"],
        [String.raw`len(xor(b"HI", pad))`, "→ `2`  암호문도 평문과 같은 길이"],
        [String.raw`fake = xor(ct, b"NO")`, "EF 77 을 NO 로 푸는 '키'를 거꾸로 만든다"],
        [String.raw`fake.hex(), xor(ct, fake)`, "→ `('a138', b'NO')`  이 키로 풀면 전혀 다른 평문"],
      ],
      trap: "완벽하지만 쓰기 어렵다. 1GB 를 보내려면 1GB 키를 미리 안전하게 나눠 가져야 한다.",
    },
    {
      id: "key-reuse", t: "키를 두 번 쓰면 키가 지워지고 평문끼리의 XOR 이 남는다",
      key: "c1 ⊕ c2 = (p1 ⊕ k) ⊕ (p2 ⊕ k) = ==p1 ⊕ p2==. 도청자는 키 없이 두 평문의 차이를 얻는다.",
      ex: `
HI ⊕ 키  →  EF 77
NO ⊕ 키  →  E9 71
EF 77 ⊕ E9 71  →  06 06
HI ⊕ NO        →  06 06      # 같다. 키가 상쇄됐다
06 06 ⊕ HI     →  NO         # 한쪽을 알면 다른 쪽이 나온다`,
      code: [
        [String.raw`ct2 = xor(b"NO", key)`, "같은 키를 또 썼다"],
        [String.raw`ct2.hex()`, "→ `'e971'`"],
        [String.raw`xor(ct, ct2).hex()`, "→ `'0606'`  도청자가 본 두 암호문의 XOR"],
        [String.raw`xor(b"HI", b"NO").hex()`, "→ `'0606'`  두 평문의 XOR 과 같다"],
        [String.raw`xor(xor(ct, ct2), b"HI")`, "→ `b'NO'`  HI 를 짐작했다면 NO 가 바로 나온다"],
      ],
      trap: "CTR·GCM 에서 논스를 재사용하면 키스트림이 같아져 정확히 이 일이 벌어진다.",
    },
    {
      id: "bit-flip", t: "암호문 비트를 뒤집으면 평문의 같은 비트가 뒤집힌다",
      key: "XOR 암호는 내용을 숨기기만 하고 ==변조는 못 막는다==. 평문을 짐작하면 키 없이 원하는 평문으로 바꿔 놓을 수 있다.",
      ex: `
보낸 암호문       EF 77            # 평문 HI
⊕ (HI ⊕ NO)       06 06
= 바꾼 암호문     E9 71
받는 쪽이 풀면    →  NO           # 키는 한 번도 안 썼다`,
      code: [
        [String.raw`evil = xor(ct, xor(b"HI", b"NO"))`, "공격자: 암호문에 (짐작한 평문 ⊕ 원하는 평문)을 XOR"],
        [String.raw`evil.hex()`, "→ `'e971'`"],
        [String.raw`xor(evil, key)`, "→ `b'NO'`  받는 쪽은 바뀐 줄 모른다"],
      ],
      trap: "암호화했으니 안전하다는 착각. 변조를 막으려면 MAC 이나 인증 암호화를 붙여야 한다.",
    },
    {
      id: "checksum", t: "XOR 체크섬은 순서를 잃어서 지문이 못 된다",
      key: "글자를 전부 XOR 한 값은 ==순서를 바꿔도 같고==, 입력 1비트 변화가 출력 1비트로만 비친다. 그래서 해시에는 뒤섞기가 필요하다.",
      ex: `
CAT  →  43 ⊕ 41 ⊕ 54  →  56
ACT  →  41 ⊕ 43 ⊕ 54  →  56     # 충돌
CAP  →  43 ⊕ 41 ⊕ 50  →  52
56 ⊕ 52  →  04  =  0000 0100    # 1비트만 다르다`,
      code: [
        [String.raw`def checksum(data):
    c = 0
    for b in data:
        c ^= b
    return c`, "`c ^= b` 는 `c = c ^ b`. 바이트를 하나씩 누적 XOR. n바이트 → 1바이트"],
        [String.raw`hex(checksum(b"CAT")), hex(checksum(b"ACT"))`, "→ `('0x56', '0x56')`  순서를 바꿔도 같다"],
        [String.raw`checksum(b"CAT") ^ checksum(b"CAP")`, "→ `4`  = `0000 0100`. 입력 1비트 차이가 그대로 1비트"],
      ],
      trap: "XOR 은 교환법칙이 성립한다. 그래서 어떤 순서로 섞든 결과가 같다.",
    },
  ],
});

LAB.add({
  id: "modular", g: "base", name: "나머지 연산", en: "mod · % · pow(b, e, m)",
  one: "나눈 나머지만 남기는 시계 계산. 공개 키 암호는 전부 이 위에서 돈다.",
  needs: [],
  mods: [
    {
      id: "mod", t: "a mod n 은 n 으로 나눈 나머지다",
      key: "결과는 늘 ==0 ~ n−1== 사이다. 곱하기 전에 줄여도, 곱한 뒤에 줄여도 나머지는 같다.",
      ex: `
25  mod 23  →  2          # 25 − 23
361 mod 23  →  16         # 361 − 345 (23 × 15)
−1  mod 23  →  22         # 시계를 한 칸 거꾸로
(100 × 200) mod 23  =  (8 × 16) mod 23  →  13`,
      code: [
        [String.raw`25 % 23, 361 % 23`, "→ `(2, 16)`  `%` 가 나머지"],
        [String.raw`divmod(361, 23)`, "→ `(15, 16)`  몫과 나머지를 한 번에(튜플)"],
        [String.raw`-1 % 23`, "→ `22`  파이썬은 음수도 0 ~ 22 로 돌려준다"],
        [String.raw`100 * 200 % 23, (100 % 23) * (200 % 23) % 23`, "→ `(13, 13)`  미리 줄여도 같다"],
      ],
      trap: "C·자바의 `%` 는 음수를 음수로 돌려준다(`-1 % 23 == -1`). 파이썬과 다르다.",
    },
    {
      id: "power-table", t: "5 를 계속 곱하면 mod 23 에서 1 ~ 22 를 한 번씩 다 돈다",
      key: "앞 값에 5 를 곱하고 23 으로 나눈 나머지를 적어 간다. 22번째에 ==1 로 돌아와== 같은 표가 반복된다.",
      ex: `
x      1  2   3  4   5  6   7   8   9  10  11
5^x    5  2  10  4  20  8  17  16  11   9  22
x     12 13  14 15  16 17  18  19  20  21  22
5^x   18 21  13 19   3 15   6   7  12  14   1     # 빠짐없이 한 번씩`,
      code: [
        [String.raw`table = [pow(5, x, 23) for x in range(1, 23)]`, "x = 1 ~ 22 의 5^x mod 23 을 리스트로(컴프리헨션)"],
        [String.raw`table[:6]`, "→ `[5, 2, 10, 4, 20, 8]`  앞 6칸"],
        [String.raw`sorted(table) == list(range(1, 23))`, "→ `True`  1 ~ 22 가 한 번씩 다 나온다"],
        [String.raw`pow(5, 22, 23), pow(5, 23, 23)`, "→ `(1, 5)`  22번째에 1, 그다음은 처음부터"],
      ],
      trap: "아무 수나 다 도는 게 아니다. 2 는 mod 23 에서 11개만 돌고 1 로 돌아온다(생성원이 아니다).",
    },
    {
      id: "square-multiply", t: "19^6 은 곱셈 세 번이면 된다",
      key: "지수를 2진수로 쪼개 ==제곱을 재활용==한다. 6 = 4 + 2 이므로 19^6 = 19^4 × 19^2. 곱할 때마다 나머지를 구한다.",
      ex: `
19^2  =  361          →  16
19^4  =  16 × 16 = 256 →  3
19^6  =  3 × 16 = 48   →  2        # 6 = 4 + 2
2048비트 지수도 곱셈 몇천 번이면 끝난다`,
      code: [
        [String.raw`s2 = 19 * 19 % 23`, "→ `16`"],
        [String.raw`s4 = s2 * s2 % 23`, "→ `3`  제곱을 한 번 더"],
        [String.raw`s4 * s2 % 23`, "→ `2`  19^4 × 19^2"],
        [String.raw`pow(19, 6, 23)`, "→ `2`  파이썬이 안에서 하는 일이 바로 이것"],
        [String.raw`bin(6)`, "→ `'0b110'`  1 이 선 자리가 4 와 2"],
      ],
      trap: "19 를 여섯 번 곱하는 게 아니다. 지수가 n비트면 곱셈은 약 2n 번이다.",
    },
    {
      id: "pow-3arg", t: "`b ** e % m` 이 아니라 `pow(b, e, m)` 을 쓴다",
      key: "`b ** e % m` 은 ==거대한 수를 다 만든 뒤== 나눈다. `pow(b, e, m)` 은 곱할 때마다 줄여서 중간값이 m 을 넘지 않는다.",
      ex: `
5 ** 100000 % 23     →  23만 비트짜리 수를 만든 뒤 나눈다
pow(5, 100000, 23)   →  중간값이 늘 23 미만
지수가 2048비트면      →  b ** e 는 우주에 다 적을 수도 없다`,
      code: [
        [String.raw`e = 10**5`, "10만"],
        [String.raw`(5**e).bit_length()`, "→ `232193`  중간 결과가 23만 비트"],
        [String.raw`pow(5, e, 23) == 5**e % 23`, "→ `True`  답은 같다. 걸리는 시간과 메모리가 다를 뿐"],
        [String.raw`pow(5, 2**2048, 23)`, "→ `13`  2048비트 지수도 즉시. `5 ** 2**2048` 은 영원히 안 끝난다"],
      ],
      trap: "`math.pow` 는 실수(float)로 계산해 큰 수에서 틀린다. 내장 `pow` 를 쓴다.",
    },
    {
      id: "fermat", t: "지수는 p − 1 마다 한 바퀴 돈다",
      key: "p 가 소수면 a^(p−1) mod p = 1 이다(페르마 소정리). 그래서 ==지수는 mod (p − 1)== 로 줄일 수 있다.",
      ex: `
5^6  mod 23  →  8
5^28 mod 23  →  8         # 28 = 22 + 6, 한 바퀴 더 돌았다
a^22 mod 23  →  1         # a = 1 ~ 22 전부
지수 쪽 시계는 23 이 아니라 22 칸`,
      code: [
        [String.raw`pow(5, 6, 23), pow(5, 28, 23)`, "→ `(8, 8)`"],
        [String.raw`all(pow(a, 22, 23) == 1 for a in range(1, 23))`, "→ `True`  1 ~ 22 전부"],
        [String.raw`pow(5, 1000, 23) == pow(5, 1000 % 22, 23)`, "→ `True`  지수는 22 로 나눈 나머지만 중요하다"],
      ],
      trap: "지수를 줄일 때 p 로 나누면 틀린다. 값은 mod p, 지수는 mod (p − 1) 이다.",
    },
    {
      id: "inverse", t: "나눗셈 대신 역원을 곱한다: pow(e, -1, φ)",
      key: "a × d mod n = 1 인 d 가 a 의 역원이다. RSA 의 개인 키 d 가 ==e 의 역원(mod φ)==이다.",
      ex: `
3 × 7  =  21  →  21 mod 20  =  1      # RSA: e = 3, d = 7, φ = 20
5 × 14 =  70  →  70 mod 23  =  1      # 5 의 역원(mod 23)은 14
4 × ?  mod 20 = 1   →  없다           # 4 와 20 은 2 를 나눠 가진다`,
      code: [
        [String.raw`d = pow(3, -1, 20)`, "지수 `-1` 이 '역원'이라는 뜻. 파이썬 3.8+"],
        [String.raw`d, 3 * d % 20`, "→ `(7, 1)`"],
        [String.raw`pow(5, -1, 23)`, "→ `14`"],
        [String.raw`try:
    pow(4, -1, 20)
except ValueError as err:
    msg = str(err)`, "역원이 없으면 예외. `try/except` 로 받는다"],
        [String.raw`msg`, "→ `'base is not invertible for the given modulus'`"],
      ],
      trap: "역원은 a 와 n 의 공약수가 1 일 때만 있다. 그래서 RSA 는 e 와 φ 가 서로소가 되게 고른다.",
    },
    {
      id: "discrete-log", t: "앞으로는 곱셈 몇 번, 거꾸로는 넣어 보기뿐이다",
      key: "x 로 5^x mod p 를 구하기는 쉽다. 값에서 ==x 를 찾는 것(이산 로그)==은 표를 뒤지는 수밖에 없다. 디피-헬먼이 이 차이에 기댄다.",
      ex: `
앞:   6  →  5^6 mod 23  →  8          # 제곱-곱, 곱셈 3번
뒤:   8  →  5^? mod 23  →  ?          # 1, 2, 3, … 넣어 본다
p = 23 이면 22번 안에 끝, p 가 2048비트면 약 2^2048 번`,
      code: [
        [String.raw`A = pow(5, 6, 23)`, "→ `8`  공개해도 되는 값"],
        [String.raw`x = next(x for x in range(1, 23) if pow(5, x, 23) == A)`, "조건에 맞는 첫 x 를 찾을 때까지 하나씩 넣는다"],
        [String.raw`x`, "→ `6`  23 이 작아서 찾았다"],
        [String.raw`pow(5, 2**2048 + 6, 23)`, "→ `12`  앞으로 가기는 지수가 2048비트여도 즉시 끝난다"],
      ],
      trap: "작은 p 는 표 한 장으로 깨진다. 실제 디피-헬먼은 2048비트 이상이거나 타원곡선을 쓴다.",
    },
  ],
});
