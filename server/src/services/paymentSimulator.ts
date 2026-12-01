import crypto from 'node:crypto';

/**
 * Replaceable Payment Provider Interface.
 * Currently uses LocalSimulatorProvider ("DEMONSTRATION — NO REAL PAYMENT").
 * Swap in a production gateway adapter during future cloud deployment without rewriting checkout.
 */
export interface PaymentInitResult {
  provider: string;
  providerRef: string;
  isDemo: boolean;
  label: string;
}

export interface PaymentProvider {
  readonly name: string;
  readonly isDemo: boolean;
  createPaymentIntent(params: {
    orderId: string;
    orderNumber: string;
    amountPaise: number;
    method: 'simulated_upi' | 'simulated_card' | 'simulated_cod';
  }): Promise<PaymentInitResult>;
}

export class LocalSimulatorProvider implements PaymentProvider {
  readonly name = 'local_simulator';
  readonly isDemo = true;

  async createPaymentIntent(params: {
    orderId: string;
    orderNumber: string;
    amountPaise: number;
    method: 'simulated_upi' | 'simulated_card' | 'simulated_cod';
  }): Promise<PaymentInitResult> {
    const token = crypto.randomBytes(5).toString('hex').toUpperCase();
    return {
      provider: this.name,
      providerRef: `SIM-${params.orderNumber}-${token}`,
      isDemo: true,
      label: 'DEMONSTRATION — NO REAL PAYMENT',
    };
  }
}

export const activePaymentProvider: PaymentProvider = new LocalSimulatorProvider();
