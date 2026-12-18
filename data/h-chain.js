/* 그룹: 해시 구조물 — 머클 트리 · 작업 증명 */

LAB.add({
  id: "merkle", g: "chain", name: "머클 트리", en: "Merkle tree · Merkle root",
  one: "거래 여러 개를 해시 하나(루트)로 묶는다. 하나만 바뀌어도 루트가 바뀐다.",
  needs: ["hash"],
  mods: [
    {
      id: "leaf", t: "잎은 거래 하나하나의 해시다",
      key: "트리의 맨 아래 칸에는 거래 자체가 아니라 ==거래의 해시==가 들어간다. 거래 길이와 상관없이 잎은 모두 32바이트다.",
      ex: `
A (41)  →  TH8  →  B1
B (42)  →  TH8  →  8E
C (43)  →  TH8  →  8C
D (44)  →  TH8  →  2F      # 잎 네 개. 장난감은 1바이트, 진짜는 32바이트`,
      code: [
        [String.raw`import hashlib`, ""],
        [String.raw`def H(b): return hashlib.sha256(b).digest()`, "바이트 → 32바이트 지문"],
        [String.raw`txs = [b"A", b"B", b"C", b"D"]`, "거래 네 개"],
        [String.raw`leaves = [H(t) for t in txs]`, "`[식 for t in 목록]` 은 목록의 각 원소에 식을 적용한 새 목록"],
        [String.raw`len(leaves), len(leaves[0])`, "→ `(4, 32)`  잎 4개, 각 1바이트 → 32바이트"],
        [String.raw`leaves[0].hex()[:16]`, "→ `'559aead08264d579'`  H(A) 의 앞 8바이트"],
      ],
      trap: "잎에 거래 원문을 그대로 넣지 않는다. 해시를 넣어야 칸 크기가 같고, 트리를 공개해도 원문이 안 보인다.",
    },
    {
      id: "pair-up", t: "둘씩 이어 붙여 해시하고, 하나 남을 때까지 올라간다",
      key: "왼쪽 32바이트 ‖ 오른쪽 32바이트를 해시하면 다시 32바이트다. 이걸 반복해 남은 하나가 ==머클 루트==다.",
      ex: `
H(AB) = TH8(B1, 8E)  →  ED
H(CD) = TH8(8C, 2F)  →  89
루트   = TH8(ED, 89)  →  46     # 거래 4개가 1바이트에 묶였다`,
      code: [
        [String.raw`def merkle_root(level):
    while len(level) > 1:
        level = [H(level[i] + level[i + 1])
                 for i in range(0, len(level), 2)]
    return level[0]`, "한 층 올라갈 때마다 원소 수가 절반. `range(0, n, 2)` 는 0, 2, 4, …"],
        [String.raw`ab = H(leaves[0] + leaves[1])`, "`+` 는 바이트 이어 붙이기. 64바이트 → 32바이트"],
        [String.raw`root = merkle_root(leaves)`, "4개 → 2개 → 1개"],
        [String.raw`root.hex()[:16]`, "→ `'1b3faa3fcc5ed50c'`"],
        [String.raw`assert root == H(ab + H(leaves[2] + leaves[3]))`, "루트 = H(H(AB) ‖ H(CD))"],
      ],
      trap: "비트코인은 SHA-256 을 두 번 쓰고 바이트 순서도 뒤집는다. 같은 거래라도 이 코드의 루트와 값이 다르다.",
    },
    {
      id: "tamper", t: "거래 하나를 바꾸면 루트가 바뀐다",
      key: "잎 하나가 바뀌면 그 위 부모, 그 위 부모가 차례로 바뀌어 ==루트까지== 간다. 루트 하나만 믿으면 아래 전부를 지킨다.",
      ex: `
A → X     H(X)   =  BB     (B1 이었다)
          H(XB)  =  1E     (ED 였다)
          H(CD)  =  89     # 그대로
          루트   =  A4     (46 이었다)  → 변조 발견`,
      code: [
        [String.raw`bad = [H(t) for t in [b"X", b"B", b"C", b"D"]]`, "거래 A 를 X 로 바꿨다"],
        [String.raw`merkle_root(bad) == root`, "→ `False`  루트가 달라졌다"],
        [String.raw`bad[0] == leaves[0], bad[1:] == leaves[1:]`, "→ `(False, True)`  `[1:]` 은 1번부터 끝까지"],
        [String.raw`H(bad[2] + bad[3]) == H(leaves[2] + leaves[3])`, "→ `True`  반대편 H(CD) 는 안 바뀐다"],
      ],
      trap: "루트 자체를 바꿔치기하면 소용없다. 루트는 서명하거나 블록 헤더처럼 따로 지켜야 한다.",
    },
    {
      id: "proof", t: "포함 증명은 형제 해시 몇 개면 된다",
      key: "'A 가 들어 있다'를 보이려고 거래 전부를 줄 필요가 없다. 올라가는 길의 ==형제 해시==만 주면 검증자가 루트까지 다시 계산한다.",
      ex: `
줄 것:   8E (A 의 형제),  89 (AB 의 형제)
검증:    TH8(A) = B1
         TH8(B1, 8E) = ED
         TH8(ED, 89) = 46  = 루트  → 들어 있다`,
      fig: (() => {
        const n = (x, y, t, k) => {
          const f = k === "sib" ? "fill:var(--orange)" : "fill:#fff";
          const w = k === "path" ? 3 : 1.5;
          return "<rect x='" + (x - 30) + "' y='" + y + "' width='60' height='30' rx='6' style='" + f + "' stroke='currentColor' stroke-width='" + w + "'/>" +
            "<text x='" + x + "' y='" + (y + 21) + "' text-anchor='middle' font-family='monospace' font-size='16' fill='currentColor'>" + t + "</text>";
        };
        const l = (x1, y1, x2, y2) => "<line x1='" + x1 + "' y1='" + y1 + "' x2='" + x2 + "' y2='" + y2 + "' stroke='currentColor'/>";
        const lx = [70, 210, 350, 490];
        let s = "<svg viewBox='0 0 560 232' xmlns='http://www.w3.org/2000/svg'>";
        s += l(280, 40, 140, 80) + l(280, 40, 420, 80) + l(140, 110, 70, 140) + l(140, 110, 210, 140) + l(420, 110, 350, 140) + l(420, 110, 490, 140);
        lx.forEach(x => { s += l(x, 170, x, 190); });
        s += n(280, 10, "46", "path") + n(140, 80, "ED", "path") + n(420, 80, "89", "sib");
        s += n(70, 140, "B1", "path") + n(210, 140, "8E", "sib") + n(350, 140, "8C") + n(490, 140, "2F");
        ["A", "B", "C", "D"].forEach((t, i) => {
          s += "<text x='" + lx[i] + "' y='210' text-anchor='middle' font-family='monospace' font-size='16' fill='currentColor'>" + t + "</text>";
        });
        s += "<text x='280' y='230' text-anchor='middle' font-size='13' fill='currentColor'>굵은 칸 = 검증자가 계산 · 색칠한 칸 = 증명으로 받는 형제</text>";
        return s + "</svg>";
      })(),
      code: [
        [String.raw`def verify(tx, proof, root):
    h = H(tx)
    for sib, side in proof:
        h = H(h + sib) if side == "R" else H(sib + h)
    return h == root`, "형제가 오른쪽(R)이면 내 뒤에, 왼쪽(L)이면 앞에 붙인다"],
        [String.raw`proof = [(leaves[1], "R"), (H(leaves[2] + leaves[3]), "R")]`, "(형제 해시, 방향) 두 쌍 = 64바이트"],
        [String.raw`verify(b"A", proof, root)`, "→ `True`"],
        [String.raw`verify(b"X", proof, root)`, "→ `False`  없는 거래는 루트에 못 닿는다"],
      ],
      trap: "방향(왼쪽/오른쪽)을 빼먹으면 안 된다. `H(a ‖ b)` 와 `H(b ‖ a)` 는 전혀 다른 값이다.",
    },
    {
      id: "log-size", t: "잎이 1024개여도 증명은 해시 10개",
      key: "증명 길이는 잎 수가 아니라 ==트리 높이(log₂ n)==다. 잎 2^20 개(약 100만)면 해시 20개, 640바이트다.",
      ex: `
잎 4개      →  높이 2   →  형제 2개
잎 1024개   →  높이 10  →  형제 10개   (320바이트)
잎 2^20개   →  높이 20  →  형제 20개   # 거래 전부 대신 640바이트`,
      code: [
        [String.raw`def make_proof(level, i):
    proof = []
    while len(level) > 1:
        proof.append((level[i ^ 1], "R" if i % 2 == 0 else "L"))
        level = [H(level[j] + level[j + 1])
                 for j in range(0, len(level), 2)]
        i //= 2
    return proof`, "`i ^ 1` 은 짝 번호(4↔5). `i //= 2` 는 부모 칸 번호"],
        [String.raw`big = [H(n.to_bytes(4, "big")) for n in range(1024)]`, "거래 1024개 = 4바이트 번호 0~1023"],
        [String.raw`p = make_proof(big, 37)`, "37번 거래의 증명"],
        [String.raw`len(p), len(p) * 32`, "→ `(10, 320)`  해시 10개 = 320바이트"],
        [String.raw`verify((37).to_bytes(4, "big"), p, merkle_root(big))`, "→ `True`"],
      ],
      trap: "증명은 '들어 있음'만 보인다. 거래가 유효한지(서명, 잔액)는 따로 확인해야 한다.",
    },
    {
      id: "odd", t: "잎이 홀수면 마지막을 복제해 짝을 맞춘다",
      key: "비트코인은 한 층의 원소가 홀수면 ==마지막 것을 한 번 더== 써서 짝을 만든다. 그래서 거래 3개와 'C 를 두 번 넣은 4개'의 루트가 같다.",
      ex: `
[A, B, C]     →  [A, B, C, C]   # 마지막 복제
루트 = H(H(AB) ‖ H(CC))
[A, B, C] 와 [A, B, C, C] 의 루트가 같다`,
      code: [
        [String.raw`def root_dup(level):
    while len(level) > 1:
        if len(level) % 2:
            level = level + [level[-1]]
        level = [H(level[i] + level[i + 1])
                 for i in range(0, len(level), 2)]
    return level[0]`, "`level[-1]` 은 마지막 원소. 홀수면 그것을 하나 더 붙인다"],
        [String.raw`abc = [H(t) for t in [b"A", b"B", b"C"]]`, "잎 3개"],
        [String.raw`root_dup(abc) == H(ab + H(abc[2] + abc[2]))`, "→ `True`  C 가 자기 자신과 짝"],
        [String.raw`root_dup(abc) == root_dup(abc + [abc[2]])`, "→ `True`  다른 목록, 같은 루트"],
      ],
      trap: "이 복제 규칙 때문에 비트코인에 '같은 루트, 다른 거래 목록' 버그(CVE-2012-2459)가 있었다.",
    },
    {
      id: "domain-sep", t: "잎과 노드에 다른 접두사를 붙여야 가짜 트리를 막는다",
      key: "접두사가 없으면 중간 노드 `H(AB) ‖ H(CD)` 의 재료 64바이트를 '거래'라고 우겨 ==거래 2개짜리 가짜 트리==를 만들 수 있다. RFC 6962 는 잎에 `00`, 노드에 `01` 을 붙인다.",
      ex: `
진짜:  잎 A, B, C, D            →  루트 R
가짜:  잎 "B1‖8E", "8C‖2F"      →  루트 R   # 같은 루트
막기:  잎 = H(00 ‖ 거래),  노드 = H(01 ‖ 왼 ‖ 오)`,
      code: [
        [String.raw`fake = [leaves[0] + leaves[1], leaves[2] + leaves[3]]`, "64바이트짜리 '거래' 2개"],
        [String.raw`merkle_root([H(t) for t in fake]) == root`, "→ `True`  가짜 트리가 같은 루트"],
        [String.raw`def leaf(t): return H(b"\x00" + t)`, "잎: 앞에 `00` 1바이트"],
        [String.raw`def node(a, b): return H(b"\x01" + a + b)`, "노드: 앞에 `01` 1바이트"],
        [String.raw`def root_sep(txs):
    level = [leaf(t) for t in txs]
    while len(level) > 1:
        level = [node(level[i], level[i + 1])
                 for i in range(0, len(level), 2)]
    return level[0]`, "구조는 같고 해시만 바뀌었다"],
        [String.raw`lf = [leaf(t) for t in txs]`, "새 규칙의 잎"],
        [String.raw`root_sep([lf[0] + lf[1], lf[2] + lf[3]]) == root_sep(txs)`, "→ `False`  같은 수법이 안 통한다"],
      ],
      trap: "RFC 6962(인증서 투명성)는 홀수 잎을 복제하지 않고 그대로 위로 올린다. 비트코인 규칙과 다르다.",
    },
  ],
});

LAB.add({
  id: "pow", g: "chain", name: "작업 증명", en: "Proof of Work · nonce · mining",
  one: "조건에 맞는 해시가 나올 때까지 논스를 바꿔 넣는다. 찾기는 비싸고 확인은 한 번.",
  needs: ["hash"],
  mods: [
    {
      id: "nonce-search", t: "조건에 맞는 논스는 하나씩 넣어 보는 수밖에 없다",
      key: "해시의 앞자리를 원하는 모양으로 만드는 지름길은 없다. 블록 내용 뒤에 ==논스==를 붙여 0, 1, 2, … 차례로 넣어 본다.",
      ex: `
조건: TH8(루트 46, 논스) 의 첫 글자가 0~3
논스 00  →  5C   아니오
논스 01  →  A4   아니오
논스 02  →  B1   아니오
논스 03  →  30   예      # 4번 만에 찾았다`,
      code: [
        [String.raw`import hashlib`, ""],
        [String.raw`def H(b): return hashlib.sha256(b).hexdigest()`, "바이트 → 64글자 16진수 문자열"],
        [String.raw`def mine(data, zeros):
    nonce = 0
    while not H(f"{data}|{nonce}".encode()).startswith("0" * zeros):
        nonce += 1
    return nonce`, "`f\"...\"` 는 중괄호 자리에 값을 끼운 글자열. `\"0\" * 4` 는 `\"0000\"`"],
        [String.raw`block = "prev=00ab12;alice->bob:5"`, "블록 내용(장난감)"],
        [String.raw`nonce = mine(block, 4)`, "→ `25370`  앞 네 글자가 0 인 논스"],
        [String.raw`H(f"{block}|{nonce}".encode())[:16]`, "→ `'000021db4b3d6c86'`"],
      ],
      trap: "논스는 비밀이 아니다. 블록과 함께 공개되고, 누구나 그 해시를 다시 계산해 본다.",
    },
    {
      id: "verify", t: "찾는 데는 수만 번, 확인은 해시 한 번",
      key: "채굴자는 수만 번 해시했지만 검증자는 ==딱 한 번== 해시해서 앞자리만 본다. 이 비대칭이 '일했다는 증거'다.",
      ex: `
채굴:  논스 00, 01, 02, 03  →  해시 4번
확인:  TH8(46, 03) = 30    →  해시 1번, 첫 글자 3 → 통과`,
      code: [
        [String.raw`h = H(f"{block}|{nonce}".encode())`, "검증자가 하는 일 전부"],
        [String.raw`h.startswith("0000")`, "→ `True`"],
        [String.raw`nonce + 1, 1`, "→ `(25371, 1)`  채굴 시도 수 대 검증 시도 수"],
        [String.raw`H(f"{block}|{nonce + 1}".encode()).startswith("0000")`, "→ `False`  옆 논스는 아니다"],
      ],
      trap: "작업 증명은 '누가' 일했는지 보이지 않는다. 일의 양만 보인다. 서명이 아니다.",
    },
    {
      id: "difficulty", t: "0 을 한 글자 더 요구하면 일이 16배",
      key: "16진수 한 글자가 0 일 확률은 1/16. 앞 z 글자가 0 이려면 평균 ==16^z 번==을 시도한다. 난이도는 이 z(실제로는 목표값)로 조절한다.",
      ex: `
0        →  평균 16 번
00       →  평균 256 번
0000     →  평균 65,536 번
비트코인 →  앞 약 76비트가 0   # 2^76 번 안팎`,
      code: [
        [String.raw`[mine(block, z) + 1 for z in (1, 2, 3)]`, "→ `[36, 856, 4620]`  실제 시도 수. 운에 따라 들쭉날쭉"],
        [String.raw`[16 ** z for z in (1, 2, 3, 4)]`, "→ `[16, 256, 4096, 65536]`  평균. `**` 는 거듭제곱"],
      ],
      trap: "평균이지 보장이 아니다. 운 좋으면 몇 번 만에, 나쁘면 몇 배가 걸린다(위 `00` 은 856번).",
    },
    {
      id: "tamper", t: "블록 내용을 바꾸면 찾아 둔 논스가 무효가 된다",
      key: "논스는 그 블록 내용에 대해서만 통한다. 금액 하나만 고쳐도 해시가 통째로 바뀌어 ==처음부터 다시== 캐야 한다.",
      ex: `
거래 A → X  루트 46 → A4
TH8(A4, 03) = 89     # 첫 글자 8 → 옛 논스 무효
다시 캔다: 00 F8, 01 44, 02 41, 03 89, 04 8A, 05 59, 06 22 → 논스 06`,
      code: [
        [String.raw`fake = "prev=00ab12;alice->bob:500"`, "금액 5 → 500"],
        [String.raw`H(f"{fake}|{nonce}".encode())[:16]`, "→ `'4873fc2c2b373a44'`  0000 이 아니다"],
        [String.raw`mine(fake, 4)`, "→ `55058`  새 논스. 다시 수만 번"],
      ],
      trap: "'이미 채굴된 블록이니 안전하다'는 말은 내용을 고치면 다시 일해야 한다는 뜻이지, 고칠 수 없다는 뜻이 아니다.",
    },
    {
      id: "chain", t: "블록마다 앞 블록의 해시를 담아 사슬이 된다",
      key: "블록 내용 = ==앞 블록 해시== ‖ 거래. 그래서 앞 블록이 바뀌면 그 뒤 모든 블록의 '앞 해시' 칸이 어긋난다.",
      ex: `
블록 0:  prev = 000…0     거래 a->b:5   →  해시 000…
블록 1:  prev = 블록 0 해시  거래 b->c:2  →  해시 000…
블록 2:  prev = 블록 1 해시  거래 c->d:1  →  해시 000…`,
      code: [
        [String.raw`def build(txs, zeros=3):
    prev, out = "0" * 64, []
    for tx in txs:
        n = mine(f"{prev}|{tx}", zeros)
        out.append((tx, n))
        prev = H(f"{prev}|{tx}|{n}".encode())
    return out`, "각 블록을 캔 뒤 그 해시가 다음 블록의 prev"],
        [String.raw`def check(chain, zeros=3):
    prev = "0" * 64
    for tx, n in chain:
        prev = H(f"{prev}|{tx}|{n}".encode())
        if not prev.startswith("0" * zeros): return False
    return True`, "블록마다 해시 한 번씩만 다시 계산"],
        [String.raw`chain = build(["a->b:5", "b->c:2", "c->d:1"])`, "블록 3개, 난이도 0 세 글자"],
        [String.raw`[n for _, n in chain]`, "→ `[4686, 1532, 8818]`  `_` 는 안 쓰는 값 자리"],
        [String.raw`check(chain)`, "→ `True`"],
      ],
      trap: "블록 해시만 사슬로 엮는다고 끝이 아니다. 여러 사슬이 경쟁할 때 '일을 가장 많이 한 사슬'을 고르는 규칙이 같이 있어야 한다.",
    },
    {
      id: "rewrite", t: "옛 블록 하나를 고치면 그 뒤 블록을 전부 다시 캔다",
      key: "블록 0 을 고치면 블록 1, 2 의 논스도 전부 무효다. 공격자는 뒤 블록을 다 캐면서 ==정직한 채굴자 전체보다 빨라야== 한다.",
      ex: `
블록 0 거래를 a->b:500 으로
→ 블록 0 해시 바뀜 → 블록 1 의 prev 어긋남 → 블록 2 도
고칠 블록이 깊을수록 다시 할 일이 쌓인다`,
      code: [
        [String.raw`bad = [("a->b:500", chain[0][1])] + chain[1:]`, "거래만 고치고 논스는 그대로"],
        [String.raw`check(bad)`, "→ `False`"],
        [String.raw`forged = build(["a->b:500", "b->c:2", "c->d:1"])`, "블록 0 부터 끝까지 다시 채굴"],
        [String.raw`[n for _, n in forged]`, "→ `[1704, 16546, 7852]`  세 논스가 전부 바뀌었다"],
        [String.raw`check(forged)`, "→ `True`  통과는 하지만 일을 세 블록치 다시 했다"],
      ],
      trap: "계산력의 과반을 가진 쪽(51% 공격)은 이 다시 캐기를 따라잡을 수 있다. 작업 증명은 암호가 아니라 비용으로 지킨다.",
    },
  ],
});
