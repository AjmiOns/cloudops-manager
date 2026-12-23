import { ValidateIf } from 'class-validator';

// The field can be absent, but not null
export const IsOptionalNotNull = () =>
  ValidateIf((_, value) => value !== undefined);
