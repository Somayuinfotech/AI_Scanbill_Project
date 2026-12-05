import { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../lib/apiClient.js';

/**
 * Maps backend validation errors onto form fields.
 * Returns the message to show at form level when nothing could be mapped.
 */
export function applyServerErrors<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  fields: Path<T>[]
): string | null {
  if (err instanceof ApiError) {
    let mapped = false;
    err.details?.forEach(({ field, message }) => {
      if (fields.includes(field as Path<T>)) {
        setError(field as Path<T>, { type: 'server', message });
        mapped = true;
      }
    });
    if (err.code === 'CONFLICT' && fields.includes('email' as Path<T>)) {
      setError('email' as Path<T>, { type: 'server', message: err.message });
      return null;
    }
    return mapped ? null : err.message;
  }
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}
