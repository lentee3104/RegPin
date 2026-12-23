/**
 * Standards-compliant CMSIS-SVD sample file showcasing:
 * - `<peripheral derivedFrom="TIM2">` inheritance (TIM3 rebased to 0x40000400)
 * - Both `<bitRange>[msb:lsb]</bitRange>` and `<bitOffset>`+`<bitWidth>` formats
 * - Unsigned Bit 31 (`0x80000000`) high-bit flags
 * - `<enumeratedValues>` in decimal, `0x`, `0b`, and `#` binary formats
 * - `<access>` (`read-only`, `write-only`, `read-write`) and `<modifiedWriteValues>oneToClear</modifiedWriteValues>` (W1C)
 */
export const SAMPLE_CMSIS_SVD = `<?xml version="1.0" encoding="utf-8"?>
<device schemaVersion="1.3" xmlns:xs="http://www.w3.org/2001/XMLSchema-instance">
  <vendor>Demo Silicon</vendor>
  <name>STM32F4_SAMPLE</name>
  <version>1.0</version>
  <description>Sample CMSIS-SVD demonstrating derivedFrom, dual bitfield syntax, W1C, and Bit-31 unsigned safety.</description>
  <cpu>
    <name>CM4</name>
    <revision>r0p1</revision>
    <endian>little</endian>
  </cpu>
  <size>32</size>
  <resetValue>0x00000000</resetValue>
  <resetMask>0xFFFFFFFF</resetMask>
  <peripherals>
    <peripheral>
      <name>TIM2</name>
      <groupName>TIM</groupName>
      <description>32-bit General-Purpose Timer 2</description>
      <baseAddress>0x40000000</baseAddress>
      <registers>
        <register>
          <name>CR1</name>
          <description>Timer Control Register 1</description>
          <addressOffset>0x00</addressOffset>
          <size>32</size>
          <access>read-write</access>
          <resetValue>0x00000000</resetValue>
          <fields>
            <field>
              <name>UIFREMAP</name>
              <description>UIF status bit remapping onto CNT[31]</description>
              <bitOffset>11</bitOffset>
              <bitWidth>1</bitWidth>
              <enumeratedValues>
                <enumeratedValue>
                  <name>NO_REMAP</name>
                  <description>No remapping</description>
                  <value>0</value>
                </enumeratedValue>
                <enumeratedValue>
                  <name>REMAP_CNT31</name>
                  <description>Copy UIF to CNT bit 31</description>
                  <value>1</value>
                </enumeratedValue>
              </enumeratedValues>
            </field>
            <field>
              <name>CKD</name>
              <description>Clock division ratio</description>
              <bitRange>[9:8]</bitRange>
              <enumeratedValues>
                <enumeratedValue>
                  <name>DIV1</name>
                  <description>tDTS = tCK_INT</description>
                  <value>#00</value>
                </enumeratedValue>
                <enumeratedValue>
                  <name>DIV2</name>
                  <description>tDTS = 2 * tCK_INT</description>
                  <value>#01</value>
                </enumeratedValue>
                <enumeratedValue>
                  <name>DIV4</name>
                  <description>tDTS = 4 * tCK_INT</description>
                  <value>0b10</value>
                </enumeratedValue>
              </enumeratedValues>
            </field>
            <field>
              <name>ARPE</name>
              <description>Auto-reload preload enable</description>
              <bitOffset>7</bitOffset>
              <bitWidth>1</bitWidth>
            </field>
            <field>
              <name>DIR</name>
              <description>Counter direction</description>
              <bitRange>[4:4]</bitRange>
              <enumeratedValues>
                <enumeratedValue>
                  <name>UP</name>
                  <description>Upcounter</description>
                  <value>0x0</value>
                </enumeratedValue>
                <enumeratedValue>
                  <name>DOWN</name>
                  <description>Downcounter</description>
                  <value>0x1</value>
                </enumeratedValue>
              </enumeratedValues>
            </field>
            <field>
              <name>CEN</name>
              <description>Counter enable</description>
              <bitOffset>0</bitOffset>
              <bitWidth>1</bitWidth>
            </field>
          </fields>
        </register>
        <register>
          <name>SR</name>
          <description>Timer Status &amp; Interrupt Flags (W1C example)</description>
          <addressOffset>0x10</addressOffset>
          <size>32</size>
          <access>read-write</access>
          <resetValue>0x00000000</resetValue>
          <fields>
            <field>
              <name>UIF</name>
              <description>Update interrupt flag (Write 1 to clear)</description>
              <bitOffset>0</bitOffset>
              <bitWidth>1</bitWidth>
              <modifiedWriteValues>oneToClear</modifiedWriteValues>
            </field>
            <field>
              <name>CC1IF</name>
              <description>Capture/Compare 1 interrupt flag</description>
              <bitOffset>1</bitOffset>
              <bitWidth>1</bitWidth>
              <modifiedWriteValues>oneToClear</modifiedWriteValues>
            </field>
          </fields>
        </register>
        <register>
          <name>CNT</name>
          <description>32-bit Counter Register with Bit 31 UIF Copy Flag</description>
          <addressOffset>0x24</addressOffset>
          <size>32</size>
          <access>read-write</access>
          <resetValue>0x80000000</resetValue>
          <fields>
            <field>
              <name>UIFCPY</name>
              <description>Read-only UIF Copy flag at Bit 31 (tests unsigned 0x80000000)</description>
              <bitRange>[31:31]</bitRange>
              <access>read-only</access>
            </field>
            <field>
              <name>CNT</name>
              <description>31-bit counter value</description>
              <bitRange>[30:0]</bitRange>
              <access>read-write</access>
            </field>
          </fields>
        </register>
      </registers>
    </peripheral>
    <peripheral derivedFrom="TIM2">
      <name>TIM3</name>
      <description>General-Purpose Timer 3 (derivedFrom TIM2, rebased to 0x40000400)</description>
      <baseAddress>0x40000400</baseAddress>
    </peripheral>
  </peripherals>
</device>
`;
