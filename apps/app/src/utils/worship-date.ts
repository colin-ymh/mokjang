import { getDateStringFromDate } from '@mokjang/utils';

export const getLatestWorshipDate = (
  worshipDay: number,
  reference = new Date()
) => {
  const date = new Date(reference);
  date.setDate(date.getDate() - ((date.getDay() - worshipDay + 7) % 7));
  return getDateStringFromDate(date);
};

export const isWorshipSessionDate = (
  value: string,
  worshipDay: number,
  today = new Date()
) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return (
    !Number.isNaN(date.getTime()) &&
    getDateStringFromDate(date) === value &&
    date.getDay() === worshipDay &&
    value <= getDateStringFromDate(today)
  );
};
