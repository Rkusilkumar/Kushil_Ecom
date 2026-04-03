import React, { useState, useMemo } from 'react';

const EMI_PLANS = [
    { months: 3, interest: 0, label: 'No Cost EMI', badge: 'Popular' },
    { months: 6, interest: 0, label: 'No Cost EMI', badge: null },
    { months: 9, interest: 13, label: 'Standard EMI', badge: null },
    { months: 12, interest: 14, label: 'Standard EMI', badge: null },
    { months: 18, interest: 15, label: 'Standard EMI', badge: null },
    { months: 24, interest: 16, label: 'Standard EMI', badge: null },
];

const BANKS = [
    'HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra', 'Yes Bank'
];

function EMICalculator({ price }) {
    const [expanded, setExpanded] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(0);

    const plans = useMemo(() => {
        return EMI_PLANS.map(plan => {
            if (plan.interest === 0) {
                return {
                    ...plan,
                    emi: Math.ceil(price / plan.months),
                    totalCost: price,
                    interestAmount: 0
                };
            }
            const monthlyRate = plan.interest / 100 / 12;
            const emi = Math.ceil(
                (price * monthlyRate * Math.pow(1 + monthlyRate, plan.months)) /
                (Math.pow(1 + monthlyRate, plan.months) - 1)
            );
            const totalCost = emi * plan.months;
            return {
                ...plan,
                emi,
                totalCost,
                interestAmount: totalCost - price
            };
        });
    }, [price]);

    if (price < 3000) return null; // EMI only for items above ₹3000

    const minEmi = plans[0].emi;

    return (
        <div className="emi-section">
            <div className="emi-teaser" onClick={() => setExpanded(!expanded)}>
                <div className="emi-teaser-left">
                    <span className="emi-teaser-icon">💳</span>
                    <div>
                        <div className="emi-teaser-title">No Cost EMI from ₹{minEmi.toLocaleString('en-IN')}/month</div>
                        <div className="emi-teaser-sub">Available on select credit cards</div>
                    </div>
                </div>
                <span className={`emi-expand-arrow ${expanded ? 'open' : ''}`}>›</span>
            </div>

            {expanded && (
                <div className="emi-details" style={{ animation: 'enter .25s ease both' }}>
                    <div className="emi-plans">
                        {plans.map((plan, idx) => (
                            <div
                                key={idx}
                                className={`emi-plan-card ${selectedPlan === idx ? 'selected' : ''}`}
                                onClick={() => setSelectedPlan(idx)}
                            >
                                {plan.badge && <span className="emi-plan-badge">{plan.badge}</span>}
                                <div className="emi-plan-months">{plan.months} months</div>
                                <div className="emi-plan-amount">₹{plan.emi.toLocaleString('en-IN')}<span>/mo</span></div>
                                <div className="emi-plan-type">{plan.label}</div>
                                {plan.interest > 0 && (
                                    <div className="emi-plan-interest">{plan.interest}% p.a.</div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Selected plan details */}
                    <div className="emi-breakdown">
                        <h4>EMI Breakdown — {plans[selectedPlan].months} months</h4>
                        <div className="emi-breakdown-row">
                            <span>Product Price</span>
                            <span>₹{price.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="emi-breakdown-row">
                            <span>Interest</span>
                            <span style={{ color: plans[selectedPlan].interestAmount === 0 ? 'var(--green)' : 'inherit' }}>
                                {plans[selectedPlan].interestAmount === 0
                                    ? 'Free'
                                    : `₹${plans[selectedPlan].interestAmount.toLocaleString('en-IN')}`
                                }
                            </span>
                        </div>
                        <div className="emi-breakdown-row total">
                            <span>Total Cost</span>
                            <span>₹{plans[selectedPlan].totalCost.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="emi-breakdown-row highlight">
                            <span>Monthly EMI</span>
                            <span>₹{plans[selectedPlan].emi.toLocaleString('en-IN')}</span>
                        </div>
                    </div>

                    {/* Pay Later Option */}
                    <div className="pay-later-section">
                        <div className="pay-later-header">
                            <span className="pay-later-icon">⏳</span>
                            <div>
                                <div className="pay-later-title">Buy Now, Pay Later</div>
                                <div className="pay-later-sub">Pay in 30 days with no interest</div>
                            </div>
                        </div>
                        <div className="pay-later-options">
                            <div className="pay-later-option">
                                <span className="pay-later-provider">Simpl</span>
                                <span className="pay-later-info">Pay after delivery</span>
                            </div>
                            <div className="pay-later-option">
                                <span className="pay-later-provider">LazyPay</span>
                                <span className="pay-later-info">Pay within 15 days</span>
                            </div>
                            <div className="pay-later-option">
                                <span className="pay-later-provider">ZestMoney</span>
                                <span className="pay-later-info">EMI without card</span>
                            </div>
                        </div>
                    </div>

                    {/* Available Banks */}
                    <div className="emi-banks">
                        <div className="emi-banks-label">Available on credit cards from:</div>
                        <div className="emi-banks-list">
                            {BANKS.map(bank => (
                                <span key={bank} className="emi-bank-tag">{bank}</span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EMICalculator;
