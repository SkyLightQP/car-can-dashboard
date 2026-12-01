import { Button, Card, Table } from '@heroui/react';

import { PlayIcon } from '@/components/Icons';
import type { DailyTrip } from '@/types/dashboard';

interface DailyTripTableProps {
  trips: DailyTrip[];
  replayDate: string;
  onReplay: (date: string) => void;
}

export function DailyTripTable({ trips, replayDate, onReplay }: DailyTripTableProps) {
  const newestFirstTrips = [...trips].reverse();

  return (
    <Card className="p-3">
      <Table variant="secondary">
        <Table.ScrollContainer>
          <Table.Content aria-label="일별 주행 기록" className="min-w-[680px]">
            <Table.Header>
              <Table.Column isRowHeader>날짜</Table.Column>
              <Table.Column>주행거리 (km)</Table.Column>
              <Table.Column>평균 속도 (km/h)</Table.Column>
              <Table.Column>최고 속도 (km/h)</Table.Column>
              <Table.Column>주행 시간</Table.Column>
              <Table.Column>재생</Table.Column>
            </Table.Header>
            <Table.Body>
              {newestFirstTrips.map((trip) => (
                <Table.Row key={trip.date}>
                  <Table.Cell>{trip.date}</Table.Cell>
                  <Table.Cell className="tabular-nums">{trip.distanceKm.toFixed(1)}</Table.Cell>
                  <Table.Cell className="tabular-nums">{trip.avgSpeedKph}</Table.Cell>
                  <Table.Cell className="tabular-nums">{trip.maxSpeedKph}</Table.Cell>
                  <Table.Cell>{trip.drivingMinutes > 0 ? `${trip.drivingMinutes}분` : '주행 없음'}</Table.Cell>
                  <Table.Cell>
                    {trip.drivingMinutes > 0 ? (
                      <Button
                        aria-label={`${trip.date} 주행 재생`}
                        aria-pressed={trip.date === replayDate}
                        isIconOnly
                        onPress={() => onReplay(trip.date)}
                        size="sm"
                        variant={trip.date === replayDate ? 'primary' : 'tertiary'}
                      >
                        <PlayIcon className="size-3.5" />
                      </Button>
                    ) : null}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </Card>
  );
}
