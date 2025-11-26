import React from 'react'
import { Controller, Control, ControllerRenderProps, FieldValues } from 'react-hook-form'

export interface CustomFormFieldProps<T extends FieldValues = FieldValues> {
    name: string
    control: Control<T>
    label?: string
    placeholder?: string
    type?: string
    defaultValue?: any
    rules?: any
    // Optional custom renderer (e.g. shadcn/ui `Input`) -> receives RHF field props
    render?: (field: ControllerRenderProps<any, any>, error?: string | undefined) => React.ReactNode
    className?: string
}

/**
 * CustomFormField
 * - Uses `Controller` from React Hook Form
 * - If `render` prop is provided it will be used to render the input (useful for shadcn/ui `Input`)
 * - Otherwise it falls back to a native `<input />`
 * - Shows a label and validation message
 */
export function CustomFormField<T extends FieldValues = FieldValues>({
    name,
    control,
    label,
    placeholder,
    type = 'text',
    defaultValue = '',
    rules,
    render,
    className
}: CustomFormFieldProps<T>) {
    return (
        <Controller
            name={name as any}
            control={control}
            defaultValue={defaultValue}
            rules={rules}
            render={({ field, fieldState }) => {
                const error = fieldState?.error?.message as string | undefined
                return (
                    <div className={className} style={{ marginBottom: 12 }}>
                        {label && (
                            <label htmlFor={name} style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>
                                {label}
                            </label>
                        )}

                        {render ? (
                            render(field, error)
                        ) : (
                            <>
                                <input
                                    id={name}
                                    {...field}
                                    placeholder={placeholder}
                                    type={type}
                                    style={{
                                        width: '100%',
                                        padding: '8px 10px',
                                        borderRadius: 6,
                                        border: error ? '1px solid #e11d48' : '1px solid #d1d5db'
                                    }}
                                />
                            </>
                        )}

                        {error && (
                            <div style={{ color: '#e11d48', marginTop: 6, fontSize: 12 }}>{error}</div>
                        )}
                    </div>
                )
            }}
        />
    )
}

export default CustomFormField
