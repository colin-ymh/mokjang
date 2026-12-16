import { useState } from 'react';
import styled from 'styled-components';
import { GRAY, GREEN, MAIN, RED, WHITE } from '@mokjang/constants';
import { WORSHIP_ATTENDANCE_STATUS, WorshipAttendance } from '@mokjang/models';
import { useScopedI18n } from '../../../../../locales/client';
import type {
  AttendanceChange,
  AttendanceSaveState,
} from '../../../organisms/attendance/mobile/use-mobile-attendance';

const Row = styled.li`
  list-style: none;
  border-bottom: 1px solid ${GRAY.LIGHT};
  padding: 16px 0;
`;
const RowTop = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  @media (max-width: 359px) {
    grid-template-columns: 1fr;
  }
`;
const Person = styled.button`
  background: transparent;
  border: 0;
  text-align: left;
  padding: 0;
  min-height: 48px;
  min-width: 0;
  cursor: pointer;
  color: ${GRAY.EXTRA_DARK};
  strong {
    display: block;
    font-size: 17px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  span {
    display: block;
    margin-top: 4px;
    font-size: 13px;
    color: ${GRAY.DARK};
    overflow-wrap: anywhere;
  }
  &:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: 3px;
    border-radius: 4px;
  }
`;
const Choices = styled.div`
  display: flex;
  gap: 8px;
`;
const Choice = styled.button<{ $selected: boolean; $absent?: boolean }>`
  min-width: 68px;
  min-height: 48px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid
    ${({ $selected, $absent }) =>
      $selected ? ($absent ? RED.DARK : GREEN.DARK) : GRAY.LIGHT};
  background: ${({ $selected, $absent }) =>
    $selected ? ($absent ? RED.LIGHT : GREEN.EXTRA_LIGHT) : WHITE};
  color: ${({ $selected, $absent }) =>
    $selected ? ($absent ? RED.DARK : GREEN.DARK) : GRAY.DARK};
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  &:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: 3px;
  }
  &:disabled {
    cursor: wait;
    opacity: 0.65;
  }
`;
const Receipt = styled.div<{ $error?: boolean }>`
  margin-top: 8px;
  font-size: 13px;
  color: ${({ $error }) => ($error ? RED.DARK : GRAY.DARK)};
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;
const Action = styled.button`
  border: 0;
  background: transparent;
  color: ${MAIN.DARK};
  min-height: 44px;
  padding: 8px 0;
  font: inherit;
  cursor: pointer;
  text-decoration: underline;
`;
const Note = styled.form`
  margin-top: 12px;
  label {
    display: block;
    font-size: 14px;
    color: ${GRAY.EXTRA_DARK};
    margin-bottom: 8px;
  }
  textarea {
    width: 100%;
    box-sizing: border-box;
    min-height: 88px;
    padding: 12px;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 8px;
    color: ${GRAY.EXTRA_DARK};
    background: ${WHITE};
    font: inherit;
    font-size: 16px;
    resize: vertical;
  }
  textarea:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
  }
`;

export default function MobileAttendanceRow({
  attendance,
  state,
  save,
}: {
  attendance: WorshipAttendance;
  state?: AttendanceSaveState;
  save: (id: string, change: AttendanceChange) => Promise<boolean>;
}) {
  const t = useScopedI18n('mobileAttendance');
  const [noteOpen, setNoteOpen] = useState(false);
  const [draft, setDraft] = useState(attendance.note ?? '');
  const member = attendance.worshipEnrollment.member;
  return (
    <Row>
      <RowTop>
        <Person
          type="button"
          aria-expanded={noteOpen}
          aria-controls={`note-${attendance.id}`}
          onClick={() => setNoteOpen((open) => !open)}
        >
          <strong>{member.name}</strong>
          <span>
            {member.group?.name || t('noGroup')}
            {attendance.note ? ` · ${t('hasNote')}` : ''}
          </span>
        </Person>
        <Choices
          role="group"
          aria-label={t('statusFor', { name: member.name })}
        >
          <Choice
            type="button"
            $selected={
              attendance.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.PRESENT
            }
            aria-pressed={
              attendance.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.PRESENT
            }
            disabled={state?.pending}
            onClick={() => {
              if (
                attendance.attendanceStatus !==
                WORSHIP_ATTENDANCE_STATUS.PRESENT
              )
                void save(attendance.id, {
                  attendanceStatus: WORSHIP_ATTENDANCE_STATUS.PRESENT,
                });
            }}
          >
            {attendance.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.PRESENT
              ? '✓ '
              : ''}
            {t('present')}
          </Choice>
          <Choice
            type="button"
            $absent
            $selected={
              attendance.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.ABSENT
            }
            aria-pressed={
              attendance.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.ABSENT
            }
            disabled={state?.pending}
            onClick={() => {
              if (
                attendance.attendanceStatus !== WORSHIP_ATTENDANCE_STATUS.ABSENT
              )
                void save(attendance.id, {
                  attendanceStatus: WORSHIP_ATTENDANCE_STATUS.ABSENT,
                });
            }}
          >
            {attendance.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.ABSENT
              ? '✓ '
              : ''}
            {t('absent')}
          </Choice>
        </Choices>
      </RowTop>
      {(state?.pending || state?.saved || state?.error) && (
        <Receipt role="status" $error={state.error}>
          {state.pending
            ? t('saving')
            : state.error
              ? t('saveFailed')
              : t('saved')}
          {state.error && state.change && (
            <Action
              type="button"
              onClick={() => void save(attendance.id, state.change!)}
            >
              {t('retry')}
            </Action>
          )}
        </Receipt>
      )}
      {noteOpen && (
        <Note
          id={`note-${attendance.id}`}
          onSubmit={async (event) => {
            event.preventDefault();
            if (await save(attendance.id, { note: draft })) setNoteOpen(false);
          }}
        >
          <label htmlFor={`note-input-${attendance.id}`}>
            {t('noteFor', { name: member.name })}
          </label>
          <textarea
            id={`note-input-${attendance.id}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={state?.pending}
          />
          <Action
            type="submit"
            disabled={state?.pending || draft === (attendance.note ?? '')}
          >
            {t('saveNote')}
          </Action>
        </Note>
      )}
    </Row>
  );
}
