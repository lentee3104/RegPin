import type { ChipDefinition } from '../../core/types';
import { ESP32_C3 } from './esp32c3';
import { INA219 } from './ina219';
import { MPU6050 } from './mpu6050';
import { STM32F103C8T6 } from './stm32f103c8t6';

export const BUILTIN_CHIPS: ChipDefinition[] = [
  STM32F103C8T6,
  ESP32_C3,
  INA219,
  MPU6050,
];

export { STM32F103C8T6, ESP32_C3, INA219, MPU6050 };
