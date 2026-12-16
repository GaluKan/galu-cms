'use client'

/** Rappel dans le widget : où régler la clé et l'établissement. */
export const GoogleReviewsHint = () => (
  <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--theme-elevation-600)' }}>
    Les avis viennent de ta fiche Google (au plus 5, choisis par Google), mis à jour toutes les 24 h. Clé API et établissement :{' '}
    <a href="/admin/globals/google-reviews">Globals → Avis Google</a>.
  </p>
)
