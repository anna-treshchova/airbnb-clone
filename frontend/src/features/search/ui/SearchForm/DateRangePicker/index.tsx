import { useUIStore, selectIsMobile } from '@/shared/model/uiStore';
import { RangePicker, type RangePickerProps } from '@/shared/ui/RangePicker';

import type { DateStringRange } from '@/entities/search';

import type { FormActions } from '../../../model';

import {
    disablePastDate,
    toDayjsDates,
    toDayjsStrings
} from './dates.utils';

type OnRangeChange = NonNullable<RangePickerProps['onChange']>;

interface DateRangePickerProps {
    dates: DateStringRange;
    handleChange: FormActions['setFields'];
    onOpenChange: NonNullable<RangePickerProps['onOpenChange']>;
}

export const DateRangePicker = ({
    dates,
    handleChange,
    onOpenChange
}: DateRangePickerProps) => {
    const isMobile = useUIStore(selectIsMobile);

    const dayjsDates = toDayjsDates(dates);

    const onChange: OnRangeChange = (pickerDates) => {
        if (!pickerDates) {
            handleChange('dates', [null, null]);
            return;
        }

        const stringDates = toDayjsStrings(pickerDates);
        handleChange('dates', stringDates);
    }

    return (
        <RangePicker
            value={dayjsDates}
            placeholder={['Check in', 'Check out']}

            isMobile={isMobile}
            disabledDate={disablePastDate}

            onChange={onChange}
            onOpenChange={onOpenChange}
        />
    )
}