const formatTeamComposition = (value: number | string, compact = false): string => {
  if (typeof value === 'number') return value > 0 ? `${value} people` : '';

  const normalized = value.trim();
  const match = normalized.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (!match) return /^\d+$/.test(normalized) ? `${normalized} people` : normalized;

  const [frontendCount, backendCount] = match.slice(1).map(Number);
  if (compact) {
    return [frontendCount > 0 ? `FE ${frontendCount}` : '', backendCount > 0 ? `BE ${backendCount}` : '']
      .filter(Boolean)
      .join(' · ');
  }

  return [
    frontendCount > 0 ? `${frontendCount} Frontend` : '',
    backendCount > 0 ? `${backendCount} Backend` : '',
  ]
    .filter(Boolean)
    .join(' · ');
};

export default formatTeamComposition;
