import { ALERT_PREVIEW_COUNT } from '@car-can-collector/domain/maintenance';
import { Card, Skeleton } from 'heroui-native';
import { Text, View } from 'react-native';

import { CardHeading } from '@/components/CardHeading';

const SKELETON_STATUS_TERMS = ['시동', '배터리', '정비'];

const SKELETON_TODAY_TERMS = ['주행거리', '주행시간', '최고 속도', '평균 속도', '연비'];

const SKELETON_STAT_LABELS = ['주간 평균 주행거리', '일일 평균 속도', '배터리 전압', '마지막 운전'];

const SKELETON_CHART_TITLES = ['일일 주행거리', '일일 평균 속도'];

export function OverviewSkeleton() {
  return (
    <View accessibilityLabel="개요 불러오는 중" accessibilityState={{ busy: true }} className="flex-col gap-3">
      <Card className="gap-[18px] rounded-2xl p-5">
        <View className="flex-col gap-0.5">
          <Text className="text-xs font-normal tracking-[0.96px] text-[var(--muted)]">총 주행거리</Text>
          <Skeleton className="h-[46px] w-44 rounded-md" />
        </View>
        <Skeleton className="h-[173px] w-full rounded-xl" />
        <View className="flex-col">
          {SKELETON_STATUS_TERMS.map((term) => (
            <View
              className="flex-row items-center justify-between gap-3 border-t border-[var(--separator)] py-2.5"
              key={term}
            >
              <Text className="text-sm leading-normal font-normal text-[var(--muted)]">{term}</Text>
              <Skeleton className="h-4 w-20 rounded-md" />
            </View>
          ))}
        </View>
        <View className="flex-row gap-2">
          <Skeleton className="h-12 flex-1 rounded-3xl" />
          <Skeleton className="h-12 flex-1 rounded-3xl" />
        </View>
      </Card>

      <Card className="gap-3 rounded-2xl p-4">
        <CardHeading title="오늘 주행" />
        <View className="flex-row flex-wrap gap-x-4 gap-y-3">
          {SKELETON_TODAY_TERMS.map((term) => (
            <View className="grow basis-[40%] flex-col gap-0.5" key={term}>
              <Text className="text-xs font-normal text-[var(--muted)]">{term}</Text>
              <Skeleton className="h-8 w-20 rounded-md" />
            </View>
          ))}
        </View>
      </Card>

      <View className="flex-row flex-wrap gap-2.5">
        {SKELETON_STAT_LABELS.map((label) => (
          <Card className="grow basis-[40%] gap-0.5 rounded-2xl p-4" key={label}>
            <Text className="text-xs font-normal text-[var(--muted)]">{label}</Text>
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="mt-1 h-3.5 w-24 rounded-md" />
          </Card>
        ))}
      </View>

      {SKELETON_CHART_TITLES.map((title) => (
        <Card className="gap-3 rounded-2xl p-4" key={title}>
          <CardHeading aside={<Skeleton className="h-6 w-20 rounded-md" />} title={title} />
          <Skeleton className="h-[140px] w-full rounded-xl" />
        </Card>
      ))}

      <Card className="gap-0 rounded-2xl px-4 py-1">
        <CardHeading className="min-h-11 items-center" title="정비 알림" />
        {Array.from({ length: ALERT_PREVIEW_COUNT }, (_, row) => (
          <View className="gap-y-1.5 border-t border-[var(--separator)] py-3" key={row}>
            <Skeleton className="h-5 w-32 rounded-md" />
            <Skeleton className="h-1.5 w-full rounded-full" />
          </View>
        ))}
      </Card>
    </View>
  );
}
