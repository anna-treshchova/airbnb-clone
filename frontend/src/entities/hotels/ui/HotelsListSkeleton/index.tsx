import { Row, Col } from 'antd';

import { useColSpan, type ColLayoutVariant } from '@/shared/hooks/useColSpan';
import { getScrollRestorationMeta } from '@/shared/lib/scroll';

import { HotelCardSkeleton } from '../HotelCardSkeleton';

interface HotelsListSkeletonProps {
    variant?: ColLayoutVariant;
    skeletonCount?: number;
}

export const HotelsListSkeleton = ({
   variant = 'medium',
   skeletonCount
}: HotelsListSkeletonProps) => {
    const { colSpan, aboveTheFoldCount } = useColSpan(variant);

    const scrollMeta = skeletonCount ? null : getScrollRestorationMeta();

    const finalCount = skeletonCount ?? scrollMeta?.count ?? aboveTheFoldCount;
    const marginTop = scrollMeta?.top;

    if (finalCount === 0) return null;

    const skeletons = Array.from({ length: finalCount });

    return (
        <div style={{ marginTop: marginTop || undefined }}>
            <Row gutter={16}>
                {skeletons.map((_, index) => (
                    <Col key={index} span={colSpan}>
                        <HotelCardSkeleton />
                    </Col>
                ))}
            </Row>
        </div>
    )
}