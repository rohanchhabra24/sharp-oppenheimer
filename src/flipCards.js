/**
 * flipCards.js
 *
 * Feature 8.1 — Gamified True/False Flip Cards (Common Misconceptions)
 * Converts each static misconception card into an interactive flip card.
 * Tracks a running score. Shows a closing message when all 5 are answered.
 */

export function initFlipCards() {
  const section = document.getElementById('misconceptions');
  if (!section) return;

  const cards = section.querySelectorAll('.misconception-flip-card');
  const scoreEl = section.querySelector('#misconception-score');
  const scoreTotalEl = section.querySelector('#misconception-total');
  const scoreContainer = section.querySelector('#misconception-score-container');
  const completionMsg = section.querySelector('#misconception-completion');

  if (!cards.length) return;

  let answered = 0;
  let score = 0;
  const total = cards.length;

  if (scoreTotalEl) scoreTotalEl.textContent = total;

  cards.forEach((card) => {
    const trueBtn = card.querySelector('.flip-btn-true');
    const falseBtn = card.querySelector('.flip-btn-false');
    const result = card.querySelector('.flip-result');

    if (!trueBtn || !falseBtn || !result) return;

    const correct = card.dataset.correct === 'false'; // all misconceptions are FALSE

    function handleAnswer(isTrue) {
      if (card.classList.contains('answered')) return;

      card.classList.add('answered', 'flipped');
      trueBtn.disabled = true;
      falseBtn.disabled = true;

      const isCorrect = !isTrue; // correct answer is always FALSE
      if (isCorrect) {
        score++;
        card.classList.add('correct');
        result.textContent = '✓ Correct — this is a myth.';
        result.dataset.result = 'correct';
      } else {
        card.classList.add('incorrect');
        result.textContent = '✗ Incorrect — this is actually a myth too!';
        result.dataset.result = 'incorrect';
      }

      answered++;
      if (scoreEl) scoreEl.textContent = score;

      if (answered === total && completionMsg) {
        completionMsg.classList.remove('hidden');
        const finalMsg = completionMsg.querySelector('#completion-text');
        if (finalMsg) {
          if (score === total) {
            finalMsg.textContent = `${score}/${total} — you've got sharper instincts than most explainers give people credit for.`;
          } else if (score >= Math.ceil(total / 2)) {
            finalMsg.textContent = `${score}/${total} — solid intuition. The corrections above are worth re-reading.`;
          } else {
            finalMsg.textContent = `${score}/${total} — these are the ones that trip everyone up. The physics section above explains why.`;
          }
        }
      }
    }

    trueBtn.addEventListener('click', () => handleAnswer(true));
    falseBtn.addEventListener('click', () => handleAnswer(false));
  });
}
