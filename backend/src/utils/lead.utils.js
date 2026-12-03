export const allowedStatusTransitions = {
  new: ["contacted", "closed_lost"],
  contacted: ["qualified", "closed_lost"],
  qualified: ["closed_won", "closed_lost"],
  closed_won: [],
  closed_lost: [],
};

export const canTransitionStatus = (currentStatus, nextStatus) => {
  return allowedStatusTransitions[currentStatus]?.includes(nextStatus) ?? false;
};