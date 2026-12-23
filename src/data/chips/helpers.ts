import { addUnsigned32, maskToWidth, widthMask } from '../../core/bitMath';
import type {
  AccessType,
  BitWidth,
  EnumeratedValue,
  PeripheralDef,
  RegisterDef,
  RegisterField,
} from '../../core/types';

export function enumVal(
  value: number,
  name: string,
  description: string
): EnumeratedValue {
  return { value: value >>> 0, name, description };
}

export function field(
  name: string,
  bitOffset: number,
  bitWidth: number,
  description: string,
  access: AccessType = 'RW',
  enumeratedValues: EnumeratedValue[] = []
): RegisterField {
  return {
    name,
    bitOffset,
    bitWidth,
    description,
    access,
    enumeratedValues,
  };
}

export function reg(
  baseAddress: number,
  name: string,
  addressOffset: number,
  size: BitWidth,
  resetValue: number,
  description: string,
  fields: RegisterField[],
  access: AccessType = 'RW',
  isI2c = false
): RegisterDef {
  const sortedFields = [...fields].sort((a, b) => b.bitOffset - a.bitOffset);
  return {
    name,
    description,
    addressOffset: addressOffset >>> 0,
    absoluteAddress: isI2c
      ? addressOffset >>> 0
      : addUnsigned32(baseAddress, addressOffset),
    size,
    resetValue: maskToWidth(resetValue, size),
    resetMask: widthMask(size),
    access,
    fields: sortedFields,
  };
}

export function clonePeripheral(
  source: PeripheralDef,
  name: string,
  baseAddress: number,
  description: string
): PeripheralDef {
  return {
    ...source,
    name,
    baseAddress: baseAddress >>> 0,
    derivedFrom: source.name,
    description,
    registers: source.registers.map((r) => ({
      ...r,
      absoluteAddress: addUnsigned32(baseAddress, r.addressOffset),
      fields: r.fields.map((f) => ({
        ...f,
        enumeratedValues: f.enumeratedValues.map((e) => ({ ...e })),
      })),
    })),
  };
}
