import { Card } from '@heroui/react';

import { MaintenanceRecordRow } from '@/components/MaintenanceRecordRow';
import { groupRecordsByYear } from '@car-can-collector/domain/maintenance';
import type { MaintenanceRecordView } from '@car-can-collector/trpc';

interface MaintenanceRecordListProps {
  records: MaintenanceRecordView[];
  defaultOdometerKm: number | null;
}

export function MaintenanceRecordList({ records, defaultOdometerKm }: MaintenanceRecordListProps) {
  return (
    <Card className="gap-0 px-0 py-1 sm:py-2">
      <div className="flex items-baseline gap-2 px-4 pt-3 pb-1 sm:px-5">
        <h2 className="text-[15px] font-semibold">정비 이력</h2>
        {records.length > 0 ? (
          <span className="text-xs text-[var(--muted)] tabular-nums">{`${records.length}건`}</span>
        ) : null}
      </div>
      {records.length === 0 ? (
        <p className="px-4 pt-2 pb-4 text-sm text-[var(--muted)] sm:px-5">아직 등록된 정비 이력이 없습니다.</p>
      ) : (
        groupRecordsByYear(records).map(({ year, records: yearRecords }) => (
          <section aria-label={`${year}년 정비 이력`} className="flex flex-col" key={year}>
            <h3 className="px-4 pt-3 pb-1 text-xs tracking-[0.08em] text-[var(--muted)] tabular-nums sm:px-5 sm:pt-4 sm:pb-1.5">
              {`${year}년`}
            </h3>
            <ul>
              {yearRecords.map((record) => (
                <li className="border-t border-[var(--separator)]" key={record.id}>
                  <MaintenanceRecordRow defaultOdometerKm={defaultOdometerKm} record={record} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </Card>
  );
}
