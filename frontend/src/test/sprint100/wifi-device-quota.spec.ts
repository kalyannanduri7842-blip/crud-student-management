import { describe, expect, it } from 'vitest';
import { classifyWifiDeviceQuota } from '../../services/sprint100/wifi-device-quota';

describe('classifyWifiDeviceQuota', () => {
  it('flags healthy vs breach states for wifi_device_quota', () => {
    expect(classifyWifiDeviceQuota('rec-1', 2.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyWifiDeviceQuota('rec-2', 7.0).severity).toBe('BREACH');
  });
});
