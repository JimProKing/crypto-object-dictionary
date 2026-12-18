/* 그룹: 대칭 암호 — 블록 암호 · 운영 모드 · 인증 암호화 */

LAB.add({
  id: "block-cipher", g: "sym", name: "블록 암호 AES", en: "AES · Cipher",
  one: "키로 고정 크기 블록 하나를 뒤섞는, 되돌릴 수 있는 기계.",
  needs: ["xor"],
  mods: [
    {
      id: "round-parts", t: "한 라운드는 키 더하기 · 치환 · 섞기 세 가지다",
      key: "블록 암호는 ==XOR 로 키 더하기 → S-box 치환 → 섞기==를 반복한다. AES 도 같은 뼈대(SP 네트워크)다.",
      ex: `
키 더하기   3C ⊕ 51  →  6D     # 앞 글자끼리, 뒤 글자끼리 XOR
치환        6D  →  A7          # 6→A, D→7  (S-box 표)
섞기        A7  →  7D          # 뒤 글자를 앞으로, 뒤에는 A⊕7

S-box  입력  0 1 2 3 4 5 6 7 8 9 A B C D E F
       출력  C 5 6 B 9 0 A D 3 E F 8 4 7 1 2`,
      code: [
        [String.raw`S = [0xC, 5, 6, 0xB, 9, 0, 0xA, 0xD, 3, 0xE, 0xF, 8, 4, 7, 1, 2]`, "4비트 S-box 표. `0x` 는 16진수로 적은 정수"],
        [String.raw`def sub(b):
    return S[b >> 4] << 4 | S[b & 0xF]`, "앞 4비트(`b >> 4`)와 뒤 4비트(`b & 0xF`)를 따로 치환"],
        [String.raw`def mix(b):
    return (b & 0xF) << 4 | ((b >> 4) ^ (b & 0xF))`, "뒤 글자를 앞으로, 뒤에는 앞⊕뒤"],
        [String.raw`f"{0x3C ^ 0x51:02X}"`, "→ `'6D'`  `:02X` 는 '16진수 대문자 두 자리'"],
        [String.raw`f"{sub(0x6D):02X}"`, "→ `'A7'`"],
        [String.raw`f"{mix(0xA7):02X}"`, "→ `'7D'`"],
      ],
      trap: "S-box 가 없으면 전부 XOR 이라 선형이다. 평문·암호문 몇 쌍으로 연립방정식을 풀면 키가 나온다.",
    },
    {
      id: "key-schedule", t: "키 3C 하나를 늘려 라운드 키 3개를 만든다",
      key: "라운드마다 다른 키를 쓴다. ==키 스케줄==이 짧은 키 하나에서 K0, K1, K2 를 뽑는다.",
      ex: `
K0 = 3C                                       # 키 그대로
K1 : 3C →앞뒤 바꾸기→ C3 →S→ 4B →⊕01→ 4A
K2 : 4A →앞뒤 바꾸기→ A4 →S→ F9 →⊕02→ FB`,
      code: [
        [String.raw`def swap(b):
    return (b & 0xF) << 4 | b >> 4`, "앞뒤 4비트 자리 바꾸기"],
        [String.raw`K0 = 0x3C`, "키 8비트 = 1바이트"],
        [String.raw`K1 = sub(swap(K0)) ^ 0x01`, "바꾸기 → S-box → 상수 XOR"],
        [String.raw`K2 = sub(swap(K1)) ^ 0x02`, "앞 라운드 키에서 다음 라운드 키"],
        [String.raw`[f"{k:02X}" for k in (K0, K1, K2)]`, "컴프리헨션: 셋을 차례로 16진수로. → `['3C', '4A', 'FB']`"],
      ],
      trap: "AES-128 도 키 16바이트를 라운드 키 11개(176바이트)로 늘린다. 같은 키를 매 라운드에 쓰지 않는다.",
    },
    {
      id: "encrypt", t: "TB8 로 L(4C) 을 암호화하면 C3",
      key: "① ⊕K0 → ② S-box → ③ 섞기 → ④ ⊕K1 → ⑤ S-box → ⑥ ⊕K2. ==마지막 라운드에는 섞기가 없다==.",
      ex: `
4C →⊕K0→ 70 →S→ DC →섞기→ C1 →⊕K1→ 8B →S→ 38 →⊕K2→ C3

E(L) = C3      E(O) = DF        # 블록 = 1바이트`,
      code: [
        [String.raw`def enc(p):
    x = mix(sub(p ^ K0))
    return sub(x ^ K1) ^ K2`, "1라운드(더하기·치환·섞기), 2라운드(더하기·치환), 마지막 ⊕K2"],
        [String.raw`f"{enc(0x4C):02X}"`, "→ `'C3'`"],
        [String.raw`f"{enc(ord('O')):02X}"`, "`ord` 는 글자 → 숫자(0x4F). → `'DF'`"],
      ],
      trap: "블록 암호 혼자서는 블록 하나(여기선 1바이트, AES 는 16바이트)만 처리한다. 긴 데이터는 운영 모드가 맡는다.",
    },
    {
      id: "decrypt", t: "모든 단계를 거꾸로 돌리면 C3 이 다시 4C",
      key: "XOR·S-box·섞기는 전부 ==되돌릴 수 있다==. 역순으로 역연산을 하면 키를 가진 사람은 평문을 되찾는다.",
      ex: `
C3 →⊕K2→ 38 →역S→ 8B →⊕K1→ C1 →역섞기→ DC →역S→ 70 →⊕K0→ 4C

역S-box  입력  0 1 2 3 4 5 6 7 8 9 A B C D E F
         출력  5 E F 8 C 1 2 D B 4 6 3 0 7 9 A
역섞기   7D → 앞 = 7⊕D = A, 뒤 = 7 → A7`,
      code: [
        [String.raw`INV = [S.index(i) for i in range(16)]`, "`S.index(i)` 는 'i 가 S 의 몇 번째 칸인가' = 역S-box"],
        [String.raw`def inv_sub(b):
    return INV[b >> 4] << 4 | INV[b & 0xF]`, "글자별로 역치환"],
        [String.raw`def unmix(b):
    return ((b >> 4) ^ (b & 0xF)) << 4 | b >> 4`, "앞⊕뒤를 앞에, 원래 앞 글자를 뒤에"],
        [String.raw`def dec(c):
    x = unmix(inv_sub(c ^ K2) ^ K1)
    return inv_sub(x) ^ K0`, "암호화의 역순. 키 순서도 K2 → K1 → K0"],
        [String.raw`f"{dec(0xC3):02X}"`, "→ `'4C'`  = L"],
      ],
      trap: "해시와 반대다. 해시는 일부러 되돌릴 수 없게, 블록 암호는 키가 있으면 되돌릴 수 있게 만든다.",
    },
    {
      id: "permutation", t: "키 하나 = 256개 입력을 256개 출력에 하나씩 짝짓는 표",
      key: "키를 정하면 블록 암호는 ==겹침 없는 짝짓기(치환)==가 된다. 출력이 겹치지 않으니 복호화가 가능하다.",
      ex: `
00 → 3B    01 → 41    …    4C → C3    4F → DF    …    FF → DB
출력 256개가 전부 다르다              # 키 3C 의 짝짓기 표
키가 바뀌면 표 전체가 바뀐다`,
      code: [
        [String.raw`outs = [enc(b) for b in range(256)]`, "0~255 전부 암호화"],
        [String.raw`len(set(outs))`, "`set` 은 중복 제거. → `256`  겹친 출력이 없다"],
        [String.raw`all(dec(enc(b)) == b for b in range(256))`, "`all` 은 '전부 참인가'. → `True`"],
      ],
      trap: "키가 8비트면 표가 256장뿐이라 전부 시도하면 끝난다. 실제 키가 128비트 이상인 이유다.",
    },
    {
      id: "aes", t: "AES 는 16바이트 블록 하나를 16바이트로 바꾼다",
      key: "AES 는 블록 16바이트, 키 16·24·32바이트, 라운드 10·12·14번이다. ==크기만 다를 뿐 TB8 과 같은 구조==다.",
      ex: `
키      00 01 02 … 0F               # 16바이트 (FIPS-197 시험 벡터)
평문    00 11 22 … FF               # 16바이트 = 블록 하나
암호문  69 C4 E0 D8 6A 7B 04 30 …   # 16바이트`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes`, "블록 암호 · 모드 도구"],
        [String.raw`key = bytes(range(16))`, "`00 01 … 0F` 16바이트 = 128비트 키"],
        [String.raw`pt = bytes.fromhex("00112233445566778899aabbccddeeff")`, "평문 블록 16바이트"],
        [String.raw`aes = Cipher(algorithms.AES(key), modes.ECB())`, "블록 하나만 돌려 볼 때는 ECB 로 감싼다"],
        [String.raw`e = aes.encryptor()`, "암호화 담당"],
        [String.raw`ct = e.update(pt) + e.finalize()`, "`update` 로 넣고 `finalize` 로 마무리. 16바이트 → 16바이트"],
        [String.raw`ct.hex()`, "→ `'69c4e0d86a7b0430…'`  표준 문서의 정답과 같다"],
        [String.raw`d = aes.decryptor()`, "복호화 담당"],
        [String.raw`assert d.update(ct) + d.finalize() == pt`, "같은 키로 되돌린다"],
      ],
      trap: "`modes.ECB()` 는 여기서 블록 하나를 보려고만 쓴다. 여러 블록에 ECB 를 쓰면 패턴이 샌다(운영 모드).",
    },
    {
      id: "avalanche", t: "평문 1비트만 바꿔도 암호문은 절반쯤 바뀐다",
      key: "좋은 블록 암호는 입력 1비트 차이를 출력 전체로 퍼뜨린다(==눈사태 효과==). AES 는 128비트 중 절반쯤 바뀐다.",
      ex: `
4C  0100 1100   →   C3  1100 0011
4D  0100 1101   →   AD  1010 1101     # 입력 1비트 차이
                    C3 ⊕ AD = 6E  → 8비트 중 5개 바뀜`,
      code: [
        [String.raw`pt2 = bytes([pt[0] ^ 1]) + pt[1:]`, "첫 바이트 맨 끝 1비트만 뒤집기. `pt[1:]` 은 2번째부터 끝까지"],
        [String.raw`e = aes.encryptor()`, "새 암호화 담당"],
        [String.raw`ct2 = e.update(pt2) + e.finalize()`, "16바이트 → 16바이트"],
        [String.raw`diff = int.from_bytes(ct, "big") ^ int.from_bytes(ct2, "big")`, "128비트 정수로 바꿔 XOR. 다른 비트만 1"],
        [String.raw`bin(diff).count("1")`, "바뀐 비트 수. → `62`  128개 중 절반쯤"],
      ],
      trap: "TB8 처럼 2라운드로는 퍼짐이 부족하다. AES 가 10라운드 이상 도는 이유다.",
    },
    {
      id: "one-block", t: "블록 크기가 안 맞으면 AES 는 받지 않는다",
      key: "ECB 로 감싼 AES 에는 ==16바이트 배수==만 들어간다. 5바이트 `HELLO` 는 패딩이나 다른 모드가 있어야 한다.",
      ex: `
HELLO             →  5바이트       # 16바이트 블록이 안 된다
AES-ECB(HELLO)    →  ValueError
AES 키 10바이트   →  ValueError    # 키도 16·24·32바이트만`,
      code: [
        [String.raw`try:
    e = aes.encryptor()
    e.update(b"HELLO") + e.finalize()
except ValueError as err:
    print(err)`, "`try/except`: 에러가 나면 멈추지 않고 except 로 간다. → 블록 길이 배수가 아니라는 에러"],
        [String.raw`try:
    algorithms.AES(bytes(10))
except ValueError as err:
    print(err)`, "→ `Invalid key size (80) for AES.`  키 80비트는 없다"],
        [String.raw`algorithms.AES(bytes(32)).key_size`, "→ `256`  키 32바이트 = AES-256"],
      ],
      trap: "0으로 대충 채우면 복호화 때 원래 길이를 모른다. 정해진 규칙(PKCS7 패딩)으로 채운다.",
    },
  ],
});

LAB.add({
  id: "cipher-mode", g: "sym", name: "운영 모드", en: "ECB · CBC · CTR",
  one: "블록 암호 하나로 긴 데이터를 잇는 방법. 모드가 안전을 가른다.",
  needs: ["block-cipher"],
  mods: [
    {
      id: "ecb", t: "ECB 는 같은 평문 블록을 같은 암호문 블록으로 만든다",
      key: "ECB 는 블록마다 따로 암호화한다. 그래서 ==평문의 반복 패턴이 암호문에 그대로== 보인다.",
      ex: `
평문     L    O    L        # 4C 4F 4C, 블록 3개
ECB      C3   DF   C3       # 1번째와 3번째가 같다
         → 'L_L' 모양이 샌다  (ECB 펭귄)`,
      code: [
        [String.raw`import secrets`, ""],
        [String.raw`from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes`, ""],
        [String.raw`key = secrets.token_bytes(16)`, "→ 매번 다른 16바이트 키"],
        [String.raw`def run(mode, data, decrypt=False):
    c = Cipher(algorithms.AES(key), mode)
    op = c.decryptor() if decrypt else c.encryptor()
    return op.update(data) + op.finalize()`, "모드만 바꿔 끼우는 도우미. `A if 조건 else B`"],
        [String.raw`pt = b"ATTACK AT DAWN!!" * 3`, "같은 16바이트 × 3 = 48바이트"],
        [String.raw`ct = run(modes.ECB(), pt)`, "48바이트 → 48바이트"],
        [String.raw`ct[0:16] == ct[16:32] == ct[32:48]`, "`[0:16]` 은 0~15번 바이트. → `True`  세 블록이 같다"],
      ],
      trap: "키가 안전해도 ECB 는 패턴을 흘린다. 코드에서 `modes.ECB()` 가 보이면 의심부터 한다.",
    },
    {
      id: "padding", t: "PKCS7 은 모자란 바이트 수를 그 숫자로 채운다",
      key: "ECB·CBC 는 길이가 16의 배수여야 한다. 5바이트면 11칸이 모자라니 ==0B(=11)를 11개== 붙인다.",
      ex: `
HELLO                           5바이트
HELLO 0B 0B 0B … 0B            16바이트   # 0B 가 11개
16바이트 평문 + 10 × 16개       32바이트   # 딱 맞아도 한 블록 더`,
      code: [
        [String.raw`from cryptography.hazmat.primitives import padding`, ""],
        [String.raw`p = padding.PKCS7(128).padder()`, "128 은 블록 크기(비트)"],
        [String.raw`padded = p.update(b"HELLO") + p.finalize()`, "5바이트 → 16바이트"],
        [String.raw`padded[5:]`, "→ `b'\\x0b\\x0b…'`  0B 가 11개"],
        [String.raw`u = padding.PKCS7(128).unpadder()`, "받는 쪽은 패딩을 떼어 낸다"],
        [String.raw`u.update(padded) + u.finalize()`, "16바이트 → 5바이트. → `b'HELLO'`"],
      ],
      trap: "'패딩이 틀렸다'는 에러를 상대에게 그대로 알려 주면 그 응답만으로 평문이 풀린다(패딩 오라클).",
    },
    {
      id: "cbc", t: "CBC 는 앞 암호문을 섞어 같은 L 도 다르게 만든다",
      key: "평문 블록을 ==바로 앞 암호문과 XOR== 한 뒤 암호화한다. 첫 블록은 앞이 없으니 IV 와 XOR 한다.",
      ex: `
IV = 99
L  4C ⊕ 99 = D5   → E →  0B
O  4F ⊕ 0B = 44   → E →  22
L  4C ⊕ 22 = 6E   → E →  9F     # 같은 L 인데 0B ≠ 9F`,
      fig: '<svg viewBox="0 0 560 160" width="100%" style="max-width:560px" fill="none" stroke="currentColor" font-family="monospace" font-size="13">' +
        '<g fill="currentColor" stroke="none" text-anchor="middle">' +
        '<text x="160" y="16">L 4C</text><text x="320" y="16">O 4F</text><text x="480" y="16">L 4C</text>' +
        '<text x="160" y="103">E</text><text x="320" y="103">E</text><text x="480" y="103">E</text>' +
        '<text x="160" y="150">0B</text><text x="320" y="150">22</text><text x="480" y="150">9F</text>' +
        '<text x="44" y="62">IV 99</text></g>' +
        '<path d="M160 22V48M320 22V48M480 22V48"/>' +
        '<circle cx="160" cy="58" r="10"/><circle cx="320" cy="58" r="10"/><circle cx="480" cy="58" r="10"/>' +
        '<path d="M150 58h20M160 48v20M310 58h20M320 48v20M470 58h20M480 48v20"/>' +
        '<path d="M160 68V84M320 68V84M480 68V84"/>' +
        '<rect x="132" y="84" width="56" height="28" rx="4"/><rect x="292" y="84" width="56" height="28" rx="4"/><rect x="452" y="84" width="56" height="28" rx="4"/>' +
        '<path d="M160 112V134M320 112V134M480 112V134"/>' +
        '<path d="M76 58H150"/>' +
        '<path d="M178 145H240V58H310M338 145H400V58H470" stroke-dasharray="4 3"/>' +
        '</svg>',
      code: [
        [String.raw`iv = secrets.token_bytes(16)`, "→ 매번 다른 16바이트. 비밀은 아니다"],
        [String.raw`ct = run(modes.CBC(iv), pt)`, "48바이트 → 48바이트 (이미 16의 배수)"],
        [String.raw`ct[0:16] == ct[32:48]`, "같은 평문 블록인데 → `False`"],
        [String.raw`run(modes.CBC(iv), ct, decrypt=True) == pt`, "복호화에도 같은 IV 가 필요하다. → `True`"],
      ],
      trap: "CBC 암호화는 앞 블록이 끝나야 다음 블록을 할 수 있어 병렬로 못 돌린다.",
    },
    {
      id: "iv", t: "IV 를 고정하면 같은 메시지가 같은 암호문이 된다",
      key: "IV 는 ==메시지마다 새로 뽑아== 암호문 앞에 붙여 보낸다. 고정하면 '같은 걸 또 보냈다'가 샌다.",
      ex: `
같은 키, 같은 IV,  "YES"   →  암호문 A
같은 키, 같은 IV,  "YES"   →  암호문 A     # 도청자: 아까와 같은 답
같은 키, 새 IV,    "YES"   →  암호문 B     # 구별 불가
보낼 때   IV ‖ 암호문                      # IV 는 공개해도 된다`,
      code: [
        [String.raw`c1 = run(modes.CBC(iv), pt)`, ""],
        [String.raw`c2 = run(modes.CBC(iv), pt)`, "같은 IV 를 또 썼다"],
        [String.raw`c1 == c2`, "→ `True`  같은 메시지임이 드러난다"],
        [String.raw`c3 = run(modes.CBC(secrets.token_bytes(16)), pt)`, "새 IV"],
        [String.raw`c1 == c3`, "→ `False`"],
        [String.raw`len(iv + c1)`, "IV ‖ 암호문으로 보낸다. 16 + 48 → `64`"],
      ],
      trap: "IV 는 비밀이 아니지만 미리 예측할 수 있으면 안 된다. CBC 의 IV 는 `secrets` 로 뽑는다.",
    },
    {
      id: "ctr", t: "CTR 은 블록 암호로 키 스트림을 만들어 XOR 한다",
      key: "논스‖카운터를 암호화한 값이 키 스트림이다. 평문은 블록 암호에 안 들어가고 ==XOR 만== 된다. 패딩도 필요 없다.",
      ex: `
A0 → E → 37      A1 → E → 40      A2 → E → FB     # 논스 A ‖ 카운터
평문         4C  4F  4C
⊕ 키 스트림  37  40  FB
CTR 암호문   7B  0F  B7`,
      code: [
        [String.raw`nonce = secrets.token_bytes(16)`, "카운터 시작값 16바이트. 메시지마다 새로"],
        [String.raw`ct = run(modes.CTR(nonce), b"HELLO")`, "5바이트 → 5바이트. 패딩 없음"],
        [String.raw`len(ct)`, "→ `5`"],
        [String.raw`ks = run(modes.CTR(nonce), bytes(5))`, "`bytes(5)` 는 00 다섯 개. 0 과 XOR 하면 키 스트림 그대로"],
        [String.raw`bytes(a ^ b for a, b in zip(ct, ks))`, "`zip` 으로 짝지어 바이트별 XOR. → `b'HELLO'`"],
      ],
      trap: "CTR 은 결국 XOR 암호다. 암호문 1비트를 뒤집으면 평문 같은 자리 1비트가 그대로 뒤집힌다.",
    },
    {
      id: "ctr-reuse", t: "CTR 논스를 재사용하면 평문끼리 XOR 이 샌다",
      key: "같은 키·같은 논스면 키 스트림이 같다. 두 암호문을 XOR 하면 키 스트림이 지워져 ==평문1 ⊕ 평문2== 가 남는다.",
      ex: `
HI  48 49  ⊕ 키 스트림 A7 3E   →  EF 77
NO  4E 4F  ⊕ 같은 A7 3E        →  E9 71
EF 77 ⊕ E9 71 = 06 06 = 48 49 ⊕ 4E 4F     # 키가 사라졌다`,
      code: [
        [String.raw`c1 = run(modes.CTR(nonce), b"HI")`, ""],
        [String.raw`c2 = run(modes.CTR(nonce), b"NO")`, "같은 논스를 또 썼다"],
        [String.raw`bytes(a ^ b for a, b in zip(c1, c2)).hex()`, "→ `'0606'`  키 없이 HI ⊕ NO 를 얻었다"],
        [String.raw`bytes(a ^ b ^ c for a, b, c in zip(c1, c2, b"HI"))`, "HI 를 아는 공격자는 → `b'NO'`"],
      ],
      trap: "AES-GCM 도 속은 CTR 이다. GCM 의 논스 재사용은 이 누출에 인증 키 유출까지 더한다.",
    },
    {
      id: "cbc-flip", t: "CBC 는 IV 를 고쳐 평문을 키 없이 바꿀 수 있다",
      key: "첫 블록 평문 = 블록 복호화 결과 ⊕ IV. IV 에 ==Δ 를 XOR== 하면 평문도 Δ 만큼 바뀌고 오류도 안 난다.",
      ex: `
원래   IV 99,  평문 L 4C,  암호문 0B
Δ   = 4C ⊕ 4D = 01               # L 을 M 으로
IV′ = 99 ⊕ 01 = 98               # 암호문은 그대로
수신  D(0B) = D5,  D5 ⊕ 98 = 4D = M    # 키 없이 바꿨다`,
      code: [
        [String.raw`order = b"amount=100;to=bo"`, "16바이트 블록 하나"],
        [String.raw`ct = run(modes.CBC(iv), order)`, "16바이트 → 16바이트"],
        [String.raw`evil = bytearray(iv)`, "`bytearray` 는 고칠 수 있는 bytes"],
        [String.raw`evil[7] ^= ord("1") ^ ord("9")`, "8번째 글자 '1' → '9'. Δ = `0x08`"],
        [String.raw`run(modes.CBC(bytes(evil)), ct, decrypt=True)`, "→ `b'amount=900;to=bo'`  오류 없이 금액이 바뀜"],
      ],
      trap: "운영 모드는 기밀성만 준다. 변조를 막으려면 MAC 을 붙이거나 처음부터 AEAD 를 쓴다.",
    },
  ],
});

LAB.add({
  id: "aead", g: "sym", name: "인증 암호화", en: "AES-GCM · ChaCha20-Poly1305",
  one: "암호화와 MAC 을 한 번에. 건드린 암호문은 아예 열리지 않는다.",
  needs: ["cipher-mode", "mac"],
  mods: [
    {
      id: "malleable", t: "암호화만 한 NO 는 키 없이 GO 로 바뀐다",
      key: "CTR 암호문에 Δ 를 XOR 하면 평문도 Δ 만큼 바뀐다. 수신자는 ==바뀐 줄 모른다==.",
      ex: `
NO  4E 4F  ⊕ 키 스트림 37 40   →  79 0F
Δ  = 4E ⊕ 47 = 09                       # N 을 G 로
79 ⊕ 09 = 70                  →  보낸 것 70 0F
70 0F ⊕ 37 40 = 47 4F = GO              # 오류 없이 도착`,
      code: [
        [String.raw`import secrets`, ""],
        [String.raw`from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes`, ""],
        [String.raw`key, nonce = secrets.token_bytes(16), secrets.token_bytes(16)`, "튜플 풀기: 두 값을 한 줄에. → 매번 다른 값"],
        [String.raw`def ctr(data):
    op = Cipher(algorithms.AES(key), modes.CTR(nonce)).encryptor()
    return op.update(data) + op.finalize()`, "CTR 은 암호화와 복호화가 같은 XOR"],
        [String.raw`ct = ctr(b"NO")`, "2바이트 → 2바이트"],
        [String.raw`evil = bytes([ct[0] ^ 0x4E ^ 0x47]) + ct[1:]`, "첫 바이트에 Δ = 09 를 XOR. 키는 안 썼다"],
        [String.raw`ctr(evil)`, "수신자의 복호화. → `b'GO'`"],
      ],
      trap: "'아무도 키를 모르니 안전하다'는 틀렸다. 내용을 몰라도 뜻은 바꿀 수 있다.",
    },
    {
      id: "encrypt-then-mac", t: "암호문에 MAC 을 붙이고, 받으면 검증부터 한다",
      key: "Encrypt-then-MAC: ==논스와 암호문 전체==에 태그를 건다. 받는 쪽은 태그가 맞을 때만 복호화한다.",
      ex: `
보낸 것    논스 0A,  암호문 79 0F,  태그 30      # MAC 키 53
조작       암호문 70 0F,  태그 30 그대로
다시 계산  태그 EF ≠ 30   →  버린다. 복호화 안 함`,
      code: [
        [String.raw`import hmac, hashlib`, ""],
        [String.raw`mac_key = secrets.token_bytes(32)`, "암호화 키와 다른 키"],
        [String.raw`tag = hmac.new(mac_key, nonce + ct, hashlib.sha256).digest()`, "논스 ‖ 암호문에 태그. → 32바이트"],
        [String.raw`def open_box(ct, tag):
    want = hmac.new(mac_key, nonce + ct, hashlib.sha256).digest()
    if not hmac.compare_digest(want, tag):
        return None
    return ctr(ct)`, "검증 먼저, 통과해야 복호화"],
        [String.raw`open_box(ct, tag)`, "→ `b'NO'`"],
        [String.raw`open_box(evil, tag)`, "→ `None`  조작된 암호문은 복호화하지 않는다"],
      ],
      trap: "평문에 MAC 을 걸고 암호화하거나(MAC-then-Encrypt) 논스를 빼고 MAC 하면 공격 틈이 생긴다.",
    },
    {
      id: "aesgcm", t: "AESGCM 은 암호화와 태그를 한 줄로 끝낸다",
      key: "AES-GCM = ==CTR 암호화 + 16바이트 태그==. 키·논스(12바이트)·평문·연관 데이터를 넣으면 암호문‖태그가 나온다.",
      ex: `
입력   키 16B,  논스 12B,  평문 "NO" 2B
출력   암호문 2B ‖ 태그 16B  =  18바이트
TB8 장난감   암호문 79 0F ‖ 태그 30     # 같은 모양, 크기만 작다`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.ciphers.aead import AESGCM`, ""],
        [String.raw`k = AESGCM.generate_key(bit_length=128)`, "→ 매번 다른 16바이트 키"],
        [String.raw`gcm = AESGCM(k)`, ""],
        [String.raw`n = secrets.token_bytes(12)`, "GCM 논스는 12바이트(96비트)"],
        [String.raw`ct = gcm.encrypt(n, b"NO", None)`, "`None` 은 연관 데이터 없음. 2바이트 → 18바이트"],
        [String.raw`len(ct)`, "→ `18`  암호문 2 + 태그 16"],
        [String.raw`gcm.decrypt(n, ct, None)`, "태그 검사 후 복호화. → `b'NO'`"],
      ],
      trap: "`AESGCM` 은 태그를 따로 주지 않고 암호문 끝 16바이트에 붙인다. 잘라 버리면 복호화가 안 된다.",
    },
    {
      id: "invalid-tag", t: "1비트만 바꿔도 InvalidTag, 평문은 한 글자도 안 나온다",
      key: "변조된 암호문을 넣으면 `decrypt` 는 결과 대신 ==`InvalidTag` 예외==를 던진다. NO→GO 공격이 막힌다.",
      ex: `
암호문 첫 바이트 ⊕ 09             # N → G 를 노린 같은 조작
decrypt   →   InvalidTag           # 평문 대신 예외`,
      code: [
        [String.raw`from cryptography.exceptions import InvalidTag`, ""],
        [String.raw`bad = bytes([ct[0] ^ 0x09]) + ct[1:]`, "malleable 모듈과 같은 조작"],
        [String.raw`try:
    gcm.decrypt(n, bad, None)
except InvalidTag:
    print("변조 거부")`, "`try/except`: 예외가 나면 except 로. → `변조 거부`"],
      ],
      trap: "`except Exception: pass` 로 삼키고 계속 진행하면 검증한 의미가 없다.",
    },
    {
      id: "aad", t: "연관 데이터는 숨기지 않고 변조만 막는다",
      key: "받는 사람 주소처럼 ==읽혀도 되지만 바뀌면 안 되는== 값은 세 번째 인자(AD)로 넣는다. 암호문엔 없고 태그에만 묶인다.",
      ex: `
AD = "to=bob"          # 평문 그대로 같이 보낸다
암호문 ‖ 태그          # 태그는 AD 까지 포함해 계산
AD 를 "to=eve" 로 바꿔 넣으면   →   InvalidTag`,
      code: [
        [String.raw`hdr = b"to=bob"`, ""],
        [String.raw`n = secrets.token_bytes(12)`, "새 메시지에는 새 논스"],
        [String.raw`ct = gcm.encrypt(n, b"NO", hdr)`, ""],
        [String.raw`len(ct)`, "→ `18`  AD 는 암호문 길이에 안 들어간다"],
        [String.raw`gcm.decrypt(n, ct, hdr)`, "→ `b'NO'`"],
        [String.raw`try:
    gcm.decrypt(n, ct, b"to=eve")
except InvalidTag:
    print("AD 변조 거부")`, "→ `AD 변조 거부`"],
      ],
      trap: "AD 는 암호화되지 않는다. 숨겨야 할 값을 AD 에 넣으면 그대로 보인다.",
    },
    {
      id: "nonce-reuse", t: "같은 키로 논스를 재사용하면 평문이 샌다",
      key: "GCM 의 암호화 부분은 CTR 이다. 논스가 같으면 키 스트림이 같아 ==평문끼리 XOR== 이 새고, 인증 키까지 복구된다.",
      ex: `
논스 A 로 NO  4E 4F  →  79 0F      # 키 스트림 37 40
논스 A 로 HI  48 49  →  7F 09      # 같은 키 스트림
79 0F ⊕ 7F 09 = 06 06 = NO ⊕ HI    # 키 없이 평문 관계`,
      code: [
        [String.raw`p1, p2 = b"attack at dawn", b"retreat at ten"`, "같은 14바이트 길이"],
        [String.raw`c1 = gcm.encrypt(n, p1, None)[:len(p1)]`, "태그 16바이트를 떼고 암호문만"],
        [String.raw`c2 = gcm.encrypt(n, p2, None)[:len(p2)]`, "같은 논스 `n` 을 또 썼다"],
        [String.raw`bytes(a ^ b ^ c for a, b, c in zip(c1, c2, p1))`, "p1 을 아는 공격자. → `b'retreat at ten'`"],
      ],
      trap: "무작위 12바이트 논스는 같은 키로 약 2^32 개 메시지까지만 권장된다. 그 전에 키를 바꾼다.",
    },
    {
      id: "chacha", t: "ChaCha20-Poly1305 는 같은 사용법에 키만 32바이트",
      key: "AES 하드웨어 명령이 없는 기기에서도 빠른 AEAD 다. ==키 32바이트, 논스 12바이트, 태그 16바이트==.",
      ex: `
AES-GCM             키 16·32B   논스 12B   태그 16B
ChaCha20-Poly1305   키 32B      논스 12B   태그 16B
TLS 1.3 · WireGuard · SSH 가 둘 중 하나를 쓴다`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305`, ""],
        [String.raw`ch = ChaCha20Poly1305(ChaCha20Poly1305.generate_key())`, "키 32바이트를 뽑아 바로 넣는다"],
        [String.raw`n = secrets.token_bytes(12)`, ""],
        [String.raw`ct = ch.encrypt(n, b"NO", hdr)`, "사용법은 AESGCM 과 같다"],
        [String.raw`len(ct)`, "→ `18`  2바이트 + 태그 16바이트"],
        [String.raw`ch.decrypt(n, ct, hdr)`, "→ `b'NO'`"],
      ],
      trap: "알고리즘을 바꿔도 규칙은 같다. 같은 키로 같은 논스를 두 번 쓰지 않는다.",
    },
  ],
});
