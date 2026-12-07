export function formatCategoryDisplayLabel(category: string): string {
  if (category === 'Makup Artist') return 'Makeup Artist';
  if (category === 'Cheff') return 'Chef';
  return category;
}
