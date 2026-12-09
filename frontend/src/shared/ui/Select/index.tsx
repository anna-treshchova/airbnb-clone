import { useRef, useEffect, type ComponentRef } from 'react';
import { Select as AntdSelect, type SelectProps as AntdSelectProps } from 'antd';
import type { DefaultOptionType } from 'antd/es/select';
import styles from './Select.module.scss';

export type SelectProps<
    ValueType = unknown,
    OptionType extends DefaultOptionType = DefaultOptionType
> = AntdSelectProps<ValueType, OptionType> & {
    isMobile: boolean;
    shouldClose?: boolean;
}

const isChrome = /Chrome|CriOS/i.test(navigator.userAgent);

export const Select = <
    ValueType = unknown,
    OptionType extends DefaultOptionType = DefaultOptionType
>({
    value,
    options,
    placeholder,
    size = 'middle',

    isMobile,
    shouldClose,
    listHeight,

    labelInValue = false,
    allowClear = true,
    showSearch = false,
    onChange,
    onOpenChange,

    ...selectProps
}: SelectProps<ValueType, OptionType>) => {
    const selectRef = useRef<ComponentRef<typeof AntdSelect>>(null);

    const defaultListHeight = isMobile
        ? isChrome ? 120 : 150
        : 300;

    useEffect(() => {
        if (shouldClose) {
            selectRef.current?.blur();
        }
    }, [shouldClose]);

    const handleChange: NonNullable<
        AntdSelectProps<ValueType, OptionType>['onChange']
    > = (value, option) => {
        onChange?.(value, option);

        if (value !== undefined) {
            selectRef.current?.blur();
        }
    };

    return (
        <AntdSelect
            {...selectProps}
            ref={selectRef}
            value={value}
            options={options}

            className={styles.dropdown}
            classNames={{
                popup: {
                    root: `${styles.popup} ${shouldClose ? styles.instantClose : ''}`,
                },
            }}
            placeholder={placeholder}
            size={size}

            listHeight={listHeight ?? defaultListHeight}

            labelInValue={labelInValue}
            allowClear={allowClear}
            showSearch={showSearch}

            onChange={handleChange}
            onOpenChange={onOpenChange}
        />
    )
}