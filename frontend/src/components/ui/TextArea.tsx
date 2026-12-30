import { useId, type ComponentProps } from 'react'
import { controlProps, Field } from './Field'

type TextAreaProps = ComponentProps<'textarea'> & { label: string; error?: string }

export function TextArea({ label, error, ...props }: TextAreaProps) {
  const id = useId()
  return (
    <Field id={id} label={label} error={error}>
      <textarea rows={4} {...controlProps(id, error, 'px-3')} {...props} />
    </Field>
  )
}
