import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { Client } from '@/index';
import { createVaultContainer, type VaultContainer } from '@/tests/container';

describe('AWS Secrets Engine', () => {
  let vault: VaultContainer;
  let vc: Client;

  // Launch
  beforeAll(async function () {
    vault = await createVaultContainer();
    vc = vault.client;

    const { error } = await vc.mount({ mountPath: 'aws', type: 'aws' });
    if (error) {
      throw error;
    }
  });

  // Down
  afterAll(async () => {
    await vault.stop();
  });

  it('should create a role', async () => {
    const policyDocument = JSON.stringify({
      Version: '2012-10-17',
      Statement: [{ Effect: 'Allow', Action: 'ec2:*', Resource: '*' }]
    });

    const { error } = await vc.aws.role({
      name: 'test-role',
      credential_type: 'iam_user',
      policy_document: policyDocument
    });

    expect(error).toBeUndefined();

    const { data: role, error: roleError } = await vc.aws.roleInfo({ name: 'test-role' });

    expect(roleError).toBeUndefined();
    expect(role?.data.credential_type).toBe('iam_user');
    expect(role?.data.policy_document).toBe(policyDocument);
  });

  it('should read the lease configuration', async () => {
    await vc.aws.configLease({ lease: '30m', lease_max: 43200 });

    const { data: lease, error } = await vc.aws.lease();

    expect(error).toBeUndefined();
    expect(lease?.data).toEqual({ lease: '30m0s', lease_max: '12h0m0s' });
  });
});
