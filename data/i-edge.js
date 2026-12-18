/* 그룹: 구현과 그다음 — 사이드채널 · 해시 기반 서명 · 동형 암호 */

LAB.add({
  id: "side-channel", g: "edge", name: "사이드채널", en: "timing attack · constant-time",
  one: "알고리즘이 아니라 구현이 흘리는 시간·전력으로 비밀을 읽는다.",
  needs: ["mac"],
  mods: [
    {
      id: "early-exit", t: "틀린 자리에서 멈추는 비교는 몇 자리 맞았는지 흘린다",
      key: "앞에서부터 비교하다 다르면 바로 멈추면, ==비교 횟수(= 응답 시간)==가 '앞에서 몇 자리 맞았나'가 된다.",
      ex: `
PIN = 472
추측 000  →  비교 1번   (첫 자리에서 멈춤)
추측 400  →  비교 2번
추측 470  →  비교 3번
추측 472  →  비교 3번   통과`,
      code: [
        [String.raw`PIN = "472"`, "서버가 가진 정답"],
        [String.raw`def leaky(guess):
    steps = 0
    for g, s in zip(guess, PIN):
        steps += 1
        if g != s:
            return False, steps
    return True, steps`, "`zip` 은 두 글자열을 한 글자씩 짝짓는다. steps 가 '걸린 시간'"],
        [String.raw`[leaky(g)[1] for g in ["000", "400", "470", "472"]]`, "→ `[1, 2, 3, 3]`"],
        [String.raw`leaky("472")`, "→ `(True, 3)`  튜플 (결과, 횟수)"],
      ],
      trap: "시간 대신 횟수를 셌을 뿐이다. 실제로는 나노초 차이도 여러 번 재서 평균을 내면 보인다.",
    },
    {
      id: "digit-by-digit", t: "한 자리씩 찾으면 1000번이 30번이 된다",
      key: "자리마다 0~9 를 넣어 보고 ==혼자 오래 걸린 글자==를 확정한다. 경우의 수가 곱(10×10×10)에서 합(10+10+10)으로 바뀐다.",
      ex: `
000 100 200 300 400 500 600 700 800 900
 1   1   1   1   2   1   1   1   1   1    →  첫 자리 4
400 410 420 430 440 450 460 470 480 490
 2   2   2   2   2   2   2   3   2   2    →  둘째 자리 7
셋째는 470~479 를 통과할 때까지  →  472`,
      code: [
        [String.raw`[leaky(f"{d}00")[1] for d in range(10)]`, "→ `[1, 1, 1, 1, 2, 1, 1, 1, 1, 1]`  4 만 길다"],
        [String.raw`known, tries = "", 0
for pos in range(3):
    for d in "0123456789":
        tries += 1
        ok, steps = leaky((known + d).ljust(3, "0"))
        if ok or steps > pos + 1:
            known += d
            break`, "`.ljust(3, \"0\")` 은 오른쪽을 0 으로 채워 3글자로"],
        [String.raw`known, tries`, "→ `('472', 16)`  전부 대입이면 최대 1000번"],
      ],
      trap: "PIN 만의 문제가 아니다. 비밀번호, 토큰, MAC 태그 비교가 전부 같은 모양이다.",
    },
    {
      id: "tag-leak", t: "MAC 태그를 평범하게 비교하면 태그가 한 글자씩 샌다",
      key: "서버가 `받은 태그 == 계산한 태그` 를 일찍 멈추는 비교로 하면, 공격자는 키 없이 ==올바른 태그==를 한 글자씩 맞춘다.",
      ex: `
태그 8글자(16진수)
전부 대입      →  16^8 = 4,294,967,296 번
한 글자씩      →  16 × 8 = 128 번 이하
64글자 태그    →  16 × 64 = 1,024 번 이하   # 원래는 2^256`,
      code: [
        [String.raw`import hmac, hashlib`, ""],
        [String.raw`TAG = hmac.new(b"key", b"pay 10", hashlib.sha256).hexdigest()[:8]`, "서버만 아는 태그 앞 8글자"],
        [String.raw`def steps(guess, secret):
    for i, (g, s) in enumerate(zip(guess, secret)):
        if g != s: return i + 1
    return len(secret) + 1`, "`enumerate` 는 (번호, 값). 몇 번째에서 멈췄나"],
        [String.raw`known, tries = "", 0
while len(known) < 8:
    for c in "0123456789abcdef":
        tries += 1
        if steps((known + c).ljust(8, "?"), TAG) > len(known) + 1:
            known += c
            break`, "한 글자가 맞으면 비교가 한 칸 더 간다"],
        [String.raw`known == TAG, tries`, "→ `(True, 89)`  키 없이 태그를 알아냈다"],
      ],
      trap: "파이썬 `==` 도 일찍 멈출 수 있다. 태그·토큰 비교에는 `==` 를 쓰지 않는다.",
    },
    {
      id: "constant-time", t: "끝까지 비교하고 마지막에 한 번만 판정한다",
      key: "틀려도 멈추지 않고 모든 자리를 본 뒤, 차이를 ==누적한 값 하나==로 판정한다. 파이썬에서는 `hmac.compare_digest` 를 쓴다.",
      ex: `
추측   비교 횟수   누적(다른 자리 수)
000       3            3
400       3            2
470       3            1     # 횟수가 늘 3 → 시간으로 알 것이 없다`,
      code: [
        [String.raw`def ct_equal(a, b):
    diff, n = 0, 0
    for x, y in zip(a, b):
        n += 1
        diff |= ord(x) ^ ord(y)
    return diff == 0, n`, "`ord` 는 글자 → 숫자. `|=` 는 OR 누적. 한 번 다르면 0 이 아니다"],
        [String.raw`[ct_equal(g, PIN)[1] for g in ["000", "400", "470"]]`, "→ `[3, 3, 3]`"],
        [String.raw`hmac.compare_digest("472", "470")`, "→ `False`  표준 상수 시간 비교"],
        [String.raw`hmac.compare_digest(TAG, known)`, "→ `True`"],
      ],
      trap: "`compare_digest` 도 길이가 다르면 바로 `False` 다. 길이는 숨기지 않으니 고정 길이 값을 비교한다.",
    },
    {
      id: "square-multiply", t: "제곱-곱 순서를 보면 지수 비트가 보인다",
      key: "제곱-곱은 비트마다 제곱(S)하고 ==비트가 1 일 때만 곱(M)==을 더 한다. 전력 파형에서 S 와 M 을 구별하면 비밀 지수가 통째로 나온다.",
      ex: `
맨 앞 비트는 늘 1 (기록에 안 나온다)
SM  S  SM       →  1 1 0 1    =  13
S  SM  SM  S    →  1 0 1 1 0  =  22`,
      code: [
        [String.raw`def power(b, e, m):
    r, trace = b, []
    for bit in bin(e)[3:]:
        r, op = r * r % m, "S"
        if bit == "1":
            r, op = r * b % m, "SM"
        trace.append(op)
    return r, " ".join(trace)`, "`bin(13)` 은 `'0b1101'`. `[3:]` 로 `0b` 와 맨 앞 1 을 뺀다"],
        [String.raw`power(5, 13, 33)`, "→ `(26, 'SM S SM')`  결과와 연산 기록"],
        [String.raw`def read(trace):
    t = trace.split()
    return int("1" + "".join("1" if x == "SM" else "0" for x in t), 2)`, "SM → 1, S → 0. `int(…, 2)` 는 2진수 글자열 → 정수"],
        [String.raw`read("SM S SM"), read("S SM SM S")`, "→ `(13, 22)`"],
      ],
      trap: "RSA 에서 이 지수가 개인 키 d 다. 스마트카드에서 실제로 쓰인 공격(단순 전력 분석)이다.",
    },
    {
      id: "ladder", t: "몽고메리 사다리는 비트와 상관없이 같은 연산을 한다",
      key: "비트가 0 이든 1 이든 ==곱 한 번, 제곱 한 번==을 한다. 기록이 늘 `MS MS …` 라 파형에서 비트를 읽을 수 없다.",
      ex: `
지수 13 (1101)  →  MS MS MS MS
지수 11 (1011)  →  MS MS MS MS     # 같은 모양
보이는 것은 비트 수(길이)뿐`,
      code: [
        [String.raw`def ladder(b, e, m):
    r0, r1, trace = 1, b, []
    for bit in bin(e)[2:]:
        if bit == "1":
            r0, r1 = r0 * r1 % m, r1 * r1 % m
        else:
            r0, r1 = r0 * r0 % m, r0 * r1 % m
        trace.append("MS")
    return r0, " ".join(trace)`, "늘 r0·r1 곱 하나, 제곱 하나. 튜플 대입은 동시에 바뀐다"],
        [String.raw`ladder(5, 13, 33)`, "→ `(26, 'MS MS MS MS')`"],
        [String.raw`ladder(5, 11, 33)[1]`, "→ `'MS MS MS MS'`  다른 지수, 같은 기록"],
        [String.raw`assert ladder(5, 13, 33)[0] == pow(5, 13, 33)`, "결과는 `pow` 와 같다"],
      ],
      trap: "파이썬의 `if` 자체가 분기라 이 코드도 진짜 상수 시간은 아니다. 실제 라이브러리는 분기 없는 교환을 쓴다.",
    },
    {
      id: "blinding", t: "블라인딩: 개인 키가 다루는 값을 매번 무작위로 가린다",
      key: "복호화 전에 암호문에 `r^e` 를 곱하고, 끝나면 `r` 로 나눈다. 비밀 지수가 ==매번 다른 값==을 계산하니 여러 번 재서 평균 내는 공격이 흐려진다.",
      ex: `
n = 33, e = 3, d = 7,  암호문 c = 8 (평문 2),  r = 5
가리기:   8 × 5^3 mod 33  =  8 × 26 mod 33  =  10
복호화:   10^7 mod 33  =  10
벗기기:   10 × 5⁻¹ mod 33  =  10 × 20 mod 33  =  2`,
      code: [
        [String.raw`import secrets`, ""],
        [String.raw`n, e, d = 33, 3, 7`, "교과서 RSA 장난감. 튜플 풀기로 세 값을 한 번에"],
        [String.raw`c = pow(2, e, n)`, "→ `8`"],
        [String.raw`r = secrets.choice([2, 4, 5, 7, 8, 10])`, "33 과 서로소인 수 중 무작위"],
        [String.raw`s = pow(c * pow(r, e, n) % n, d, n)`, "가린 값을 복호화. → 매번 다른 값"],
        [String.raw`s * pow(r, -1, n) % n`, "→ `2`  `pow(r, -1, n)` 은 r 의 역원"],
      ],
      trap: "사이드채널은 알고리즘 증명으로 못 막는다. 직접 짜지 말고 검증된 라이브러리를 쓴다.",
    },
  ],
});

LAB.add({
  id: "hash-signature", g: "edge", name: "해시 기반 서명", en: "Lamport · XMSS · SLH-DSA",
  one: "해시 함수만으로 만든 서명. 비밀을 공개하는 것이 곧 서명이다.",
  needs: ["hash", "signature"],
  mods: [
    {
      id: "keygen", t: "개인 키는 비트마다 비밀 두 개, 공개 키는 그 해시",
      key: "램포트 서명은 소인수분해도 이산 로그도 안 쓰고 ==해시의 역상 저항성==에만 기댄다. 그래서 양자 컴퓨터(쇼어)에 안 깨진다.",
      ex: `
           비트 0일 때    비트 1일 때
개인 키 1:   11            22
개인 키 2:   33            44
공개 키 1:   TH8(11)=89     TH8(22)=04
공개 키 2:   TH8(33)=E8     TH8(44)=2F`,
      code: [
        [String.raw`import hashlib, secrets`, ""],
        [String.raw`def H(b): return hashlib.sha256(b).digest()`, ""],
        [String.raw`sk = [(secrets.token_bytes(32), secrets.token_bytes(32))
      for _ in range(256)]`, "256자리 × 비밀 2개. `_` 는 안 쓰는 반복 변수"],
        [String.raw`pk = [(H(a), H(b)) for a, b in sk]`, "비밀마다 해시. 튜플 풀기로 (a, b)"],
        [String.raw`sum(len(a) + len(b) for a, b in pk)`, "→ `16384`  공개 키 512 × 32바이트"],
      ],
      trap: "양자 내성 표준이 전부 해시 기반은 아니다. ML-DSA·ML-KEM 은 격자 기반이고, SLH-DSA 가 해시 기반이다.",
    },
    {
      id: "sign", t: "서명 = 메시지 해시의 비트가 고른 쪽 비밀을 공개하는 것",
      key: "메시지를 해시해 256비트를 얻고, i번째 비트가 0 이면 `sk[i][0]`, 1 이면 `sk[i][1]` 을 내놓는다. ==비밀의 절반이 공개==된다.",
      ex: `
메시지 10
첫째 비트 1  →  22 공개
둘째 비트 0  →  33 공개
서명 = (22, 33)`,
      code: [
        [String.raw`def bits(msg):
    d = int.from_bytes(H(msg), "big")
    return [(d >> (255 - i)) & 1 for i in range(256)]`, "`>>` 는 오른쪽 밀기, `& 1` 은 맨 끝 비트. 앞 비트부터"],
        [String.raw`def sign(msg): return [sk[i][b] for i, b in enumerate(bits(msg))]`, "자리마다 비트가 고른 비밀"],
        [String.raw`bits(b"transfer 10")[:8]`, "→ `[0, 1, 1, 0, 1, 1, 0, 0]`  해시의 앞 8비트"],
        [String.raw`sig = sign(b"transfer 10")`, ""],
        [String.raw`len(b"".join(sig))`, "→ `8192`  서명 256 × 32바이트. Ed25519 는 64바이트"],
      ],
      trap: "메시지 자체가 아니라 메시지의 해시에 서명한다. 그래야 길이와 상관없이 256자리로 고정된다.",
    },
    {
      id: "verify", t: "검증 = 공개된 비밀을 해시해 공개 키 칸과 맞춘다",
      key: "검증자는 서명의 각 값을 해시해서, 메시지 비트가 가리키는 공개 키 칸과 같은지 본다. 해시를 거꾸로 못 푸니 ==비밀을 아는 사람만== 맞는 값을 낸다.",
      ex: `
서명 (22, 33), 메시지 10
TH8(22) = 04  =  공개 키 1 의 '1' 칸  예
TH8(33) = E8  =  공개 키 2 의 '0' 칸  예   → 통과`,
      code: [
        [String.raw`def verify(msg, sig):
    return all(H(s) == pk[i][b]
               for i, (s, b) in enumerate(zip(sig, bits(msg))))`, "`all` 은 전부 참일 때만 참. 256칸 모두 맞아야 통과"],
        [String.raw`verify(b"transfer 10", sig)`, "→ `True`"],
        [String.raw`verify(b"transfer 99", sig)`, "→ `False`  해시 비트가 달라 다른 칸을 본다"],
      ],
      trap: "검증에 비밀은 하나도 안 쓴다. 해시 함수와 공개 키만 있으면 누구나 확인한다.",
    },
    {
      id: "reuse", t: "같은 키로 두 번 서명하면 비밀이 양쪽 다 샌다",
      key: "두 메시지의 비트가 다른 자리에서는 0쪽 비밀과 1쪽 비밀이 ==둘 다 공개==된다. 램포트 키는 일회용(OTS)이다.",
      ex: `
메시지 10 의 서명  →  22, 33
메시지 01 의 서명  →  11, 44
공격자가 아는 비밀  →  11, 22, 33, 44   # 전부`,
      code: [
        [String.raw`b1, b2 = bits(b"transfer 10"), bits(b"transfer 20")`, "두 메시지의 256비트"],
        [String.raw`sig2 = sign(b"transfer 20")`, "같은 키로 두 번째 서명"],
        [String.raw`sum(x != y for x, y in zip(b1, b2))`, "→ `126`  이만큼의 자리는 비밀 두 개가 다 샜다"],
      ],
      trap: "두 번이면 약 절반의 자리가 뚫린다. 서명할 때마다 남은 자리가 빠르게 줄어든다.",
    },
    {
      id: "forge", t: "새어 나온 비밀을 골라 담으면 서명한 적 없는 메시지가 통과한다",
      key: "필요한 (자리, 비트) 비밀이 전부 새어 있는 메시지를 찾을 때까지 메시지를 바꿔 본다. 같은 키를 여러 번 쓸수록 ==위조할 메시지를 금방 찾는다==.",
      ex: `
아는 비밀: 11, 22, 33, 44
위조 11  →  (22, 44)   통과
위조 00  →  (11, 33)   통과    # 서명자는 둘 다 서명한 적 없다`,
      code: [
        [String.raw`known = {}
for k in range(6):
    m = f"msg {k}".encode()
    for i, (s, b) in enumerate(zip(sign(m), bits(m))):
        known[(i, b)] = s`, "같은 키로 6번 서명. `{}` 는 사전, 키는 (자리, 비트)"],
        [String.raw`len(known)`, "→ `503`  512개 비밀 중 이만큼이 샜다"],
        [String.raw`def forge(msg):
    need = list(enumerate(bits(msg)))
    if all(x in known for x in need):
        return [known[x] for x in need]`, "필요한 비밀이 다 있으면 서명을 조립. 없으면 `None`"],
        [String.raw`i = 0
while forge(f"pay mallory {i}".encode()) is None:
    i += 1`, "될 때까지 메시지 번호를 바꾼다"],
        [String.raw`fake = f"pay mallory {i}".encode()`, "→ `b'pay mallory 57'`  58번째 시도"],
        [String.raw`verify(fake, forge(fake))`, "→ `True`  서명자는 이 메시지에 서명한 적이 없다"],
      ],
      trap: "키를 백업에서 되살려 쓰는 것도 재사용이다. 일회용 키는 '썼다'는 기록까지 지켜야 한다.",
    },
    {
      id: "many-keys", t: "일회용 키 여러 개를 머클 트리로 묶어 공개 키 하나로 만든다",
      key: "일회용 공개 키들을 잎으로 머클 트리를 만들고 ==루트 32바이트==를 공개 키로 쓴다. 서명 = 램포트(계열) 서명 + 그 키의 포함 증명이다.",
      ex: `
일회용 키 4개  →  잎 4개  →  루트 = 공개 키
3번째 키로 서명  =  OTS 서명 + 형제 해시 2개
XMSS·LMS   : 쓴 키 번호를 기억하는 상태 유지형
SLH-DSA    : 상태 없음 (SPHINCS+, FIPS 205)`,
      code: [
        [String.raw`def lamport_pk():
    s = [(secrets.token_bytes(32), secrets.token_bytes(32))
         for _ in range(256)]
    return b"".join(H(a) + H(b) for a, b in s)`, "새 일회용 키의 공개 키. 16384바이트"],
        [String.raw`leaves = [H(lamport_pk()) for _ in range(4)]`, "키마다 16384바이트 → 32바이트"],
        [String.raw`top = H(H(leaves[0] + leaves[1]) + H(leaves[2] + leaves[3]))`, "머클 루트"],
        [String.raw`len(top)`, "→ `32`  일회용 키 4개를 대표하는 공개 키"],
      ],
      trap: "XMSS·LMS 는 키 번호 상태를 잃으면 같은 일회용 키를 다시 쓰게 된다. 상태가 없는 쪽이 SLH-DSA 다.",
    },
  ],
});

LAB.add({
  id: "homomorphic", g: "edge", name: "동형 암호", en: "homomorphic encryption · Paillier",
  one: "암호문을 풀지 않고 계산한다. 결과를 풀면 평문끼리 계산한 값이 나온다.",
  needs: ["rsa"],
  mods: [
    {
      id: "rsa-mul", t: "교과서 RSA 는 암호문끼리 곱하면 평문이 곱해진다",
      key: "(a^e)(b^e) = (ab)^e 이므로 ==E(a)·E(b) = E(a·b)==다. 서버는 2 와 3 을 모르는 채 곱셈을 대신 해 준다.",
      ex: `
n = 33, e = 3, d = 7
E(2) = 2^3 mod 33  =  8
E(3) = 3^3 mod 33  =  27
8 × 27 = 216 mod 33  =  18       # 서버가 한 일
D(18) = 18^7 mod 33  =  6  =  2 × 3`,
      code: [
        [String.raw`n, e, d = 33, 3, 7`, "교과서 RSA 장난감. 튜플 풀기"],
        [String.raw`ca, cb = pow(2, e, n), pow(3, e, n)`, "→ `(8, 27)`  `pow(b, e, m)` 은 b^e mod m"],
        [String.raw`c = ca * cb % n`, "→ `18`  서버는 암호문만 곱한다"],
        [String.raw`pow(c, d, n)`, "→ `6`  키 주인이 풀면 2 × 3"],
      ],
      trap: "패딩(OAEP)을 붙인 실제 RSA 는 이 성질이 없다. 일부러 막아 둔 것이다.",
    },
    {
      id: "no-add", t: "RSA 에 덧셈은 안 통한다",
      key: "암호문을 더해서 풀면 엉뚱한 값이 나온다. 한 가지 연산만 통하면 ==부분 동형==, 덧셈과 곱셈이 다 통하면 ==완전 동형(FHE)==이다.",
      ex: `
8 + 27 = 35 mod 33  =  2
D(2) = 2^7 mod 33  =  29     # 2 + 3 = 5 가 아니다`,
      code: [
        [String.raw`(ca + cb) % n`, "→ `2`"],
        [String.raw`pow((ca + cb) % n, d, n)`, "→ `29`  5 가 아니다"],
      ],
      trap: "완전 동형 암호(BGV, CKKS, TFHE)는 존재하지만 평문 계산보다 수천 배 이상 느리다.",
    },
    {
      id: "overflow", t: "결과가 n 을 넘으면 나머지만 남는다",
      key: "평문은 0~n−1 의 수다. 곱이 n 을 넘으면 ==mod n 으로 접힌== 값이 나온다. 키를 키워도 이 한계는 같다.",
      ex: `
n = 33:   E(6) · E(7)  →  42 mod 33  =  9
n = 3233: E(6) · E(7)  →  42          # 충분히 크면 그대로
n = 3233: E(60)·E(70)  →  4200 mod 3233 = 967`,
      code: [
        [String.raw`pow(pow(6, e, n) * pow(7, e, n) % n, d, n)`, "→ `9`  42 를 33 으로 나눈 나머지"],
        [String.raw`N, E = 61 * 53, 17`, "조금 큰 교과서 RSA. N = 3233"],
        [String.raw`D = pow(E, -1, 60 * 52)`, "→ `2753`  `pow(E, -1, φ)` 는 역원"],
        [String.raw`pow(pow(6, E, N) * pow(7, E, N) % N, D, N)`, "→ `42`"],
        [String.raw`pow(pow(60, E, N) * pow(70, E, N) % N, D, N)`, "→ `967`  4200 이 넘쳤다"],
      ],
      trap: "넘쳐도 오류가 안 난다. 결과 범위는 계산을 맡기는 쪽이 미리 맞춰야 한다.",
    },
    {
      id: "add-toy", t: "덧셈 장난감: 암호문을 더하면 합계의 암호문이 된다",
      key: "암호문 = (평문 + 키) mod 100 이면 암호문의 합 = (평문의 합 + 키의 합) mod 100. 서버는 ==개별 급여를 못 본 채== 합계를 낸다.",
      ex: `
급여 12, 25, 31   키 62, 71, 90
암호문  74, 96, 21
서버:   74 + 96 + 21 = 191 mod 100  =  91
풀기:   91 − (62+71+90 = 223 → 23)  =  68  =  12+25+31`,
      code: [
        [String.raw`pay, keys = [12, 25, 31], [62, 71, 90]`, ""],
        [String.raw`cts = [(m + k) % 100 for m, k in zip(pay, keys)]`, "→ `[74, 96, 21]`"],
        [String.raw`total = sum(cts) % 100`, "→ `91`  서버가 하는 일"],
        [String.raw`(total - sum(keys)) % 100`, "→ `68`  파이썬 `%` 는 음수도 0~99 로 맞춘다"],
      ],
      trap: "합이 100 을 넘으면 넘친다. 급여 합이 130 이면 복호화 결과는 30 이다.",
    },
    {
      id: "paillier", t: "Paillier: 공개 키로 암호화하고, 같은 평문도 매번 다른 암호문",
      key: "E(m) = (n+1)^m · r^n mod n². 공개 키 n 만 있으면 누구나 암호화하고, 무작위 ==r 이 매번 달라== 같은 표도 다른 암호문이 된다.",
      ex: `
n = 15 (3×5), n² = 225,  (n+1)^m = 1 + 15m  (mod 225)
E(2), r = 2  →  31 × 2^15 mod 225  =  158
E(2), r = 4  →  31 × 4^15 mod 225  =  94    # 같은 2, 다른 암호문`,
      code: [
        [String.raw`import math, secrets`, ""],
        [String.raw`p, q = 293, 433`, "장난감 소수. 실제는 각 1024비트 이상"],
        [String.raw`n = p * q; n2 = n * n`, "공개 키 n. 암호문은 mod n²"],
        [String.raw`lam = math.lcm(p - 1, q - 1); mu = pow(lam, -1, n)`, "개인 키 (λ, μ)"],
        [String.raw`def enc(m):
    r = secrets.randbelow(n - 1) + 1
    while math.gcd(r, n) != 1:
        r = secrets.randbelow(n - 1) + 1
    return pow(n + 1, m, n2) * pow(r, n, n2) % n2`, "r 은 n 과 서로소인 무작위 수"],
        [String.raw`def dec(c): return (pow(c, lam, n2) - 1) // n * mu % n`, "`//` 는 몫(정수 나눗셈)"],
        [String.raw`enc(5) == enc(5), dec(enc(5))`, "→ `(False, 5)`  매번 다른 암호문, 같은 평문"],
      ],
      trap: "r 을 고정하면 같은 표가 같은 암호문이 돼 누가 무엇을 냈는지 맞출 수 있다.",
    },
    {
      id: "paillier-add", t: "Paillier 암호문을 곱하면 평문이 더해진다",
      key: "(1+an)(1+bn) = 1+(a+b)n + abn² ≡ 1+(a+b)n (mod n²). 그래서 ==E(a)·E(b) = E(a+b)==다. 암호화된 표를 열지 않고 집계한다.",
      ex: `
n = 15, n² = 225
(1+2·15)(1+3·15) = 31 × 46 = 1426 mod 225  =  76
76 = 1 + 5·15      # 2 + 3 = 5`,
      code: [
        [String.raw`votes = [1, 0, 1, 1, 0, 1]`, "찬성 1, 반대 0"],
        [String.raw`ballots = [enc(v) for v in votes]`, "→ 매번 다른 암호문 6개. 서버는 이것만 받는다"],
        [String.raw`tally = math.prod(ballots) % n2`, "`math.prod` 는 전부 곱하기. 암호문 곱 = 평문 합"],
        [String.raw`dec(tally)`, "→ `4`  찬성 4표"],
        [String.raw`dec(pow(enc(7), 3, n2))`, "→ `21`  거듭제곱하면 평문에 상수를 곱한다"],
      ],
      trap: "평문끼리 곱하기는 안 된다. Paillier 도 덧셈만 되는 부분 동형이다.",
    },
    {
      id: "malleable", t: "계산이 된다는 것은 누구나 고칠 수 있다는 뜻이다",
      key: "서버가 E(100) 을 몰래 곱해도 ==오류 없이== 104 가 나온다. 동형성은 가단성과 같은 성질이라, 기능이자 위험이다.",
      ex: `
진짜 집계:  E(4)
몰래 곱함:  E(4) · E(100)  =  E(104)     # 아무 경고 없음
RSA 도:     E(6) · E(2)    =  E(12)`,
      code: [
        [String.raw`stuffed = tally * enc(100) % n2`, "서버가 100표를 끼워 넣었다"],
        [String.raw`dec(stuffed)`, "→ `104`  복호화는 성공한다"],
        [String.raw`pow(c * pow(2, 3, 33) % 33, 7, 33)`, "→ `12`  RSA 암호문 c(=E(6))에 E(2) 를 곱했다"],
      ],
      trap: "동형 암호는 기밀성만 준다. 계산이 올바른지는 서명이나 영지식 증명으로 따로 보장한다.",
    },
  ],
});
