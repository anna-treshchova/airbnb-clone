import { useState, useEffect, type ReactNode } from 'react';
import { Button, Popover as AntPopover, type PopoverProps as AntPopoverProps } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import styles from './Popover.module.scss';

export type PopoverProps = {
    content: ReactNode;
    placeholder: string;
    value?: string;
    maxValueWidth?: number | string;
    shouldClose?: boolean;
    placement?: AntPopoverProps['placement'];
    onOpenChange?: AntPopoverProps['onOpenChange'];
}

export const Popover = ({
    content,
    placeholder,
    value,
    maxValueWidth,
    shouldClose,
    placement = 'bottomLeft',
    onOpenChange,
}: PopoverProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const hasValue = Boolean(value);
    const buttonContent = hasValue ? value : placeholder;

    useEffect(() => {
        if (shouldClose) {
            setIsOpen(false);
            onOpenChange?.(false);
        }
    }, [shouldClose]);

    const handleOpenChange = (nextOpen: boolean) => {
        setIsOpen(nextOpen);
        onOpenChange?.(nextOpen);
    }

    return (
        <AntPopover
            open={isOpen}
            content={content}
            trigger='click'
            classNames={{
                root: `${styles.popover} ${shouldClose ? styles.instantClose : ''}`,
            }}
            placement={placement}
            onOpenChange={handleOpenChange}
        >
            <Button className={`${styles.popoverButton} ${hasValue ? styles.hasValue : ''}`}>
                <span style={{ maxWidth: maxValueWidth }}>
                    {buttonContent}
                </span>
                <DownOutlined className={styles.arrowIcon} />
            </Button>
        </AntPopover>
    )
}