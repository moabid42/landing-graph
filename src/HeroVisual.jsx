// The fork and merge symbol is sampled from public/favicon-default.svg and
// rendered with contribution tiles and a green palette.
const branchRows = [
  '00000000000000000000000000000000',
  '00000000000645345345700000000000',
  '00000000053453100053453000000000',
  '00000004530100001000014530000000',
  '00000045300001000010000345000000',
  '00000450001000010000100003400000',
  '00004501000770000100001000530000',
  '00045000010770100001000010045000',
  '00053010000770001000010000153000',
  '00530000100771000010000100004500',
  '00300100007777010000100001000300',
  '05400001067777777100001000010480',
  '04501000067777778881000010000530',
  '05300010007777007888710000100340',
  '03010000100771000088888100001050',
  '04000100001770010088888001000030',
  '05100001000770000188888000010040',
  '03001000010770100088888010000150',
  '04500010007777007888710000100530',
  '05310000167777778880000100001340',
  '05400100067777777700100001000480',
  '00500001007777000100001000010500',
  '00341000010770100001000010005300',
  '00053010000770001000010000153000',
  '00034000100771000010000100034000',
  '00005300001770010000100001340000',
  '00000451000010000100001003400000',
  '00000034510000100001000534000000',
  '00000005340100001000015340000000',
  '00000000053453000053453000000000',
  '00000000000634534534700000000000',
  '00000000000000000000000000000000',
]

function ContributionGrid({ rows, label }) {
  const edgeLayers = 2
  const width = rows[0].length
  const height = rows.length
  const fade = [1, 0.5, 0.18]
  const tiles = []

  for (let row = -edgeLayers; row < height + edgeLayers; row += 1) {
    for (let column = -edgeLayers; column < width + edgeLayers; column += 1) {
      const edgeDistance = Math.max(
        0,
        -row,
        row - height + 1,
        -column,
        column - width + 1
      )
      const nearestRow = Math.max(0, Math.min(row, height - 1))
      const nearestColumn = Math.max(0, Math.min(column, width - 1))
      const level = Number(rows[nearestRow][nearestColumn])
      // Stagger a few green tiles independently without changing the shape or
      // producing a different first frame on every render.
      const seed =
        (Math.imul(row + 3, 73856093) ^ Math.imul(column + 3, 19349663)) >>> 0
      const animated =
        row >= 0 &&
        row < height &&
        column >= 0 &&
        column < width &&
        level >= 3 &&
        seed % 1 === 0
      const shiftedLevel =
        level <= 5
          ? Math.min(9, level + 2 + (seed % 2))
          : Math.max(3, level - 2 - (seed % 2))

      tiles.push(
        <rect
          key={`${row}-${column}`}
          className={`codeprint-cell level-${level}${animated ? ' is-animated' : ''}`}
          style={
            animated
              ? {
                  '--cp-base': `var(--cp-${level})`,
                  '--cp-shift': `var(--cp-${shiftedLevel})`,
                  '--cp-duration': `${5 + (seed % 57) / 10}s`,
                  '--cp-delay': `${-((seed >>> 8) % 101) / 10}s`,
                }
              : undefined
          }
          x={(column + edgeLayers) * 12 + 0.75}
          y={(row + edgeLayers) * 12 + 0.75}
          width="10.5"
          height="10.5"
          rx="2"
          opacity={fade[edgeDistance]}
        />
      )
    }
  }

  return (
    <svg
      viewBox={`0 0 ${(width + edgeLayers * 2) * 12} ${(height + edgeLayers * 2) * 12}`}
      role="img"
      aria-label={label}
    >
      {tiles}
    </svg>
  )
}

export default function HeroVisual() {
  return (
    <aside className="hero-visual" aria-label="Branch mark">
      <div className="hero-visual-stage">
        <ContributionGrid
          rows={branchRows}
          label="Green contribution squares form a Git graph mark with a branch that forks and merges"
        />
      </div>
    </aside>
  )
}
