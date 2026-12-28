export function updateProgressBar({ progressBar, progressText, count, total, strings }) {
  if (!progressBar || !progressText) return;
  progressBar.style.width = total ? `${(count / total) * 100}%` : '0%';
  progressText.textContent = strings.game.progressShort(count, total);
}
export function updatePassportInfo({ passportInfo, count, total, strings }) {
  if (passportInfo) passportInfo.textContent = strings.game.progress(count, total);
}
