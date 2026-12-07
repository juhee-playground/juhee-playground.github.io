const formatTeamComposition = (value: number | string, compact = false): string => {
  if (typeof value === 'number') return value > 0 ? `${value} 명` : '';

  const normalized = value.trim();
  const match = normalized.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (!match) return /^\d+$/.test(normalized) ? `${normalized} 명` : normalized;

  const [frontendCount, backendCount] = match.slice(1).map(Number);
  if (compact) {
    return [frontendCount > 0 ? `FE ${frontendCount}명` : '', backendCount > 0 ? `BE ${backendCount}명` : '']
      .filter(Boolean)
      .join(' · ');
  }

  return [frontendCount > 0 ? `${frontendCount} Frontend` : '', backendCount > 0 ? `${backendCount} Backend` : '']
    .filter(Boolean)
    .join(' · ');
};

export default formatTeamComposition;
