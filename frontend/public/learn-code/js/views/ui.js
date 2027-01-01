export function progressBar(done, total) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span style="width:${pct}%"></span></div>`
}

export function percentDone(done, total) {
  return total ? Math.round((done / total) * 100) : 0
}
