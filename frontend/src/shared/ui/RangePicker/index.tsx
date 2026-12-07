import { useState, TouchEvent } from 'react';
import { DatePicker, type GetProps } from 'antd';
import styles from './RangePicker.module.scss';

const { RangePicker: AntdRangePicker } = DatePicker;

type AntdRangePickerProps = GetProps<typeof AntdRangePicker>;

export type RangePickerProps = AntdRangePickerProps & {
    isMobile: boolean;
};

export const RangePicker = ({
    isMobile,

    value,
    placeholder,
    size = isMobile ? 'small' : 'middle',
    format ='DD MMM',
    disabledDate,

    onChange,
    onOpenChange,
}: RangePickerProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleOpenChange = (nextOpen: boolean) => {
        setIsOpen(nextOpen);
        onOpenChange?.(nextOpen);
    }

    const handleTouchEnd = (e: TouchEvent<HTMLDivElement>): void => {
        if (e.target instanceof Element && e.target.closest('.ant-picker-clear')) {
            return;
        }

        if (!isOpen) {
            handleOpenChange(true)
        }
    }

    return (
        <div onTouchEnd={handleTouchEnd}>
            <AntdRangePicker
                open={isOpen}
                className={styles.input}
                value={value}
                placeholder={placeholder}
                size={size}
                format={format}
                inputReadOnly
                disabledDate={disabledDate}

                classNames={{
                    popup: {
                        root: styles.rangePickerPopup,
                    },
                }}
                getPopupContainer={(trigger) =>
                    isMobile
                        ? document.body
                        : trigger.parentElement ?? document.body
                }

                onChange={onChange}
                onOpenChange={handleOpenChange}
            />
        </div>
    )
}