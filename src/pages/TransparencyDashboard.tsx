import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from 'recharts';
import { 
  BarChart3, Scale, GraduationCap, ShieldCheck, Lock, 
  HelpCircle, CheckCircle2, TrendingUp, Calculator 
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Offer } from '../types';

export const TransparencyDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'benchmarks' | 'compare' | 'campus'>('benchmarks');

  // Benchmark State
  const [roleFilter, setRoleFilter] = useState('Software Engineer');
  const [benchmarkData, setBenchmarkData] = useState<any>(null);
  const [benchmarkLoading, setBenchmarkLoading] = useState(false);

  // Comparison State
  const [myOffers, setMyOffers] = useState<Offer[]>([]);
  const [selectedOfferIds, setSelectedOfferIds] = useState<string[]>([]);
  const [comparisonResult, setComparisonResult] = useState<any[]>([]);
  const [compareLoading, setCompareLoading] = useState(false);

  // Campus Analytics State
  const [campusData, setCampusData] = useState<any>(null);
  const [campusLoading, setCampusLoading] = useState(false);

  const fetchBenchmarks = async () => {
    try {
      setBenchmarkLoading(true);
      const res = await api.get(`/transparency/benchmarks?role=${encodeURIComponent(roleFilter)}`);
      setBenchmarkData(res.data);
    } catch (err: any) {
      console.error('Error fetching benchmarks:', err);
    } finally {
      setBenchmarkLoading(false);
    }
  };

  const fetchMyOffers = async () => {
    if (user?.role !== 'CANDIDATE') return;
    try {
      const res = await api.get('/offers/my-offers');
      const verified = (res.data.offers || []).filter((o: Offer) => o.verificationStatus === 'VERIFIED');
      setMyOffers(verified);
      if (verified.length >= 2) {
        setSelectedOfferIds([verified[0].id, verified[1].id]);
      }
    } catch (err: any) {
      console.error('Error fetching candidate offers:', err);
    }
  };

  const runComparison = async () => {
    if (selectedOfferIds.length < 2) {
      alert('Please select at least 2 verified offers to run side-by-side comparison');
      return;
    }
    try {
      setCompareLoading(true);
      const res = await api.post('/transparency/compare', { offerIds: selectedOfferIds });
      setComparisonResult(res.data.comparison || []);
    } catch (err: any) {
      alert(`Comparison failed: ${err.response?.data?.error || err.message}`);
    } finally {
      setCompareLoading(false);
    }
  };

  const fetchCampusAnalytics = async () => {
    try {
      setCampusLoading(true);
      const res = await api.get('/transparency/campus/analytics');
      setCampusData(res.data.analytics);
    } catch (err: any) {
      console.error('Error fetching campus analytics:', err);
    } finally {
      setCampusLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'benchmarks') fetchBenchmarks();
    if (activeTab === 'compare') fetchMyOffers();
    if (activeTab === 'campus') fetchCampusAnalytics();
  }, [activeTab]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="main-content">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Verified Compensation & Transparency</h1>
          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
            k-Anonymity Protected
          </span>
        </div>
        <p className="text-sm text-slate-600 mt-1">
          Explore aggregate market compensation trends derived strictly from cryptographically verified offer letters.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mt-6" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'benchmarks'}
          onClick={() => setActiveTab('benchmarks')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'benchmarks'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Anonymized Benchmarks
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'compare'}
          onClick={() => setActiveTab('compare')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'compare'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Scale className="w-4 h-4" />
          Offer Comparison & Take-Home
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'campus'}
          onClick={() => setActiveTab('campus')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'campus'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Placement Cell Analytics
        </button>
      </div>

      {/* Tab 1: Benchmarks */}
      {activeTab === 'benchmarks' && (
        <div className="mt-6 space-y-6">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs font-bold text-slate-700 shrink-0">Filter Designation:</span>
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
              }}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <option value="Software Engineer">Software Engineer</option>
              <option value="Cloud Consultant">Cloud Consultant</option>
              <option value="Product Manager">Product Manager (Low Sample - Test k-Anonymity)</option>
            </select>
            <button
              onClick={fetchBenchmarks}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors"
            >
              Update Analytics
            </button>
          </div>

          {/* k-Anonymity Privacy Banner */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-start gap-3 shadow-md">
            <Lock className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-sm block text-indigo-300 mb-0.5">k-Anonymity Enforcement Active (k ≥ 5)</span>
              To comply with the India DPDP Act and prevent reverse-engineering of individual salaries, statistics are only calculated and displayed if at least 5 verified offers exist in the selected role/company bucket.
            </div>
          </div>

          {benchmarkLoading ? (
            <div className="py-12 text-center text-slate-500">Aggregating verified data...</div>
          ) : !benchmarkData?.kAnonymityMet ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
              <Lock className="w-10 h-10 text-amber-600 mx-auto mb-2" />
              <h3 className="font-bold text-amber-950 text-base">Insufficient Verified Data for Aggregation</h3>
              <p className="text-xs text-amber-900 mt-1 max-w-md mx-auto">
                {benchmarkData?.message || 'At least 5 verified offers required in this bucket.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Statistical Metrics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Median CTC</span>
                  <span className="text-xl font-black text-slate-900 mt-1 block">
                    ₹{benchmarkData.benchmarks.medianCtcLpa} LPA
                  </span>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-1">Verified Median</span>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">P25 – P75 Spread</span>
                  <span className="text-xl font-black text-slate-900 mt-1 block">
                    ₹{benchmarkData.benchmarks.p25CtcLpa} – ₹{benchmarkData.benchmarks.p75CtcLpa} LPA
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-1">Middle 50% Range</span>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Median Fixed Base</span>
                  <span className="text-xl font-black text-slate-900 mt-1 block">
                    ₹{benchmarkData.benchmarks.medianFixedLpa} LPA
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-1">Guaranteed Base</span>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Fixed-to-Var Ratio</span>
                  <span className="text-xl font-black text-slate-900 mt-1 block">
                    {benchmarkData.benchmarks.fixedToVariableRatio}x
                  </span>
                  <span className="text-[10px] text-indigo-700 font-bold block mt-1">Healthy Stability</span>
                </div>
              </div>

              {/* Company Breakdown Chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Average Verified CTC by Participating Employer (₹ In LPA)
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={benchmarkData.benchmarks.companyBreakdown.map((c: any) => ({
                      company: c.company,
                      averageCtcLpa: Number((c.averageCtc / 100000).toFixed(1)),
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="company" tick={{ fontSize: 11 }} />
                      <YAxis unit="L" tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="averageCtcLpa" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Average CTC (LPA)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Offer Comparison Tool */}
      {activeTab === 'compare' && (
        <div className="mt-6 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-indigo-600" />
              Side-by-Side Offer Comparison & Net Take-Home Estimator
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Select 2 to 4 of your verified offers to compare fixed vs variable risk, joining bonuses, and estimated monthly in-hand cash flow.
            </p>

            {myOffers.length < 2 ? (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                You must hold at least 2 verified offers in your Candidate Vault to run comparisons.
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {myOffers.map((off) => (
                    <label
                      key={off.id}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors flex items-center gap-2 ${
                        selectedOfferIds.includes(off.id)
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedOfferIds.includes(off.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedOfferIds([...selectedOfferIds, off.id]);
                          } else {
                            setSelectedOfferIds(selectedOfferIds.filter((id) => id !== off.id));
                          }
                        }}
                        className="w-3.5 h-3.5 rounded text-indigo-600"
                      />
                      <span>{off.roleTitle} @ {off.organization.legalName}</span>
                    </label>
                  ))}
                </div>

                <button
                  onClick={runComparison}
                  disabled={compareLoading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                >
                  {compareLoading ? 'Calculating Net In-Hand...' : 'Run Comparative Breakdown'}
                </button>
              </div>
            )}
          </div>

          {comparisonResult.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {comparisonResult.map((c, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-xs font-bold text-indigo-700">{c.company}</span>
                    <h4 className="text-lg font-black text-slate-900">{c.roleTitle}</h4>
                    <span className="text-xs text-slate-500">{c.location}</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Total CTC</span>
                      <span className="font-extrabold text-slate-900 text-sm">₹{c.ctcTotalLpa} LPA</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Fixed Base Pay</span>
                      <span className="font-bold text-slate-800">₹{c.fixedPayLpa} LPA ({c.fixedPercentage}%)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Variable / Performance</span>
                      <span className="font-bold text-slate-800">₹{c.variablePayLpa} LPA ({c.variablePercentage}%)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Joining / Relocation Bonus</span>
                      <span className="font-bold text-slate-800">₹{c.bonusLpa} LPA</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Risk Assessment</span>
                      <span className={`font-bold ${c.fixedPercentage >= 80 ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {c.riskLevel}
                      </span>
                    </div>
                  </div>

                  {/* Net Take-Home Box */}
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Estimated Monthly In-Hand</span>
                    <span className="text-lg font-black text-emerald-950 block mt-0.5">
                      ~ ₹{c.estimatedMonthlyInHandInr.toLocaleString('en-IN')} / mo
                    </span>
                    <span className="text-[10px] text-emerald-700 mt-1 block">
                      Post-tax estimate under Indian Tax New Regime
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Campus Analytics */}
      {activeTab === 'campus' && (
        <div className="mt-6 space-y-6">
          {campusLoading ? (
            <div className="py-12 text-center text-slate-500">Loading campus insights...</div>
          ) : !campusData ? (
            <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center text-slate-500 text-xs">
              No campus metrics available.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Recorded Offers</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">{campusData.totalOffers}</span>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Platform Verified Rate</span>
                  <span className="text-2xl font-black text-emerald-600 mt-1 block">{campusData.platformVerificationRate}</span>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Accepted Offers</span>
                  <span className="text-2xl font-black text-indigo-600 mt-1 block">{campusData.acceptedOffers}</span>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Joined Graduates</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">{campusData.joinedOffers}</span>
                </div>
              </div>

              {/* Recruiter Trust Index Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <h3 className="text-sm font-bold text-slate-900">Recruiting Partner Reliability & Verification Index</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-200">
                      <tr>
                        <th scope="col" className="px-6 py-3">Partner Organization</th>
                        <th scope="col" className="px-6 py-3">Offers Issued</th>
                        <th scope="col" className="px-6 py-3">Verification Rate</th>
                        <th scope="col" className="px-6 py-3">Trust Tier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {campusData.recruiterReliability?.map((r: any) => (
                        <tr key={r.organizationId} className="hover:bg-slate-50">
                          <td className="px-6 py-3.5 font-bold text-slate-900">{r.legalName}</td>
                          <td className="px-6 py-3.5 text-slate-600">{r.totalOffersIssued}</td>
                          <td className="px-6 py-3.5 text-slate-600 font-semibold">{r.verifiedOfferRate}</td>
                          <td className="px-6 py-3.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {r.reliabilityScore}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
