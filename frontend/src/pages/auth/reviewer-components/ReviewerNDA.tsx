import React, { useState } from "react";
import { Checkbox, FormControlLabel, CircularProgress } from "@mui/material";
import { CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Props {
    completed: boolean;
    onComplete: () => void | Promise<void>;
}

const ReviewerNDA: React.FC<Props> = ({ completed, onComplete }) => {
    const [checked, setChecked] = useState(completed);
    const [isLoading, setIsLoading] = useState(false);
    const { t } = useTranslation();

    React.useEffect(() => {
        setChecked(completed);
    }, [completed]);

    const handleComplete = async () => {
        if (!checked) return;
        setIsLoading(true);
        try {
            await onComplete();
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <h3 className="text-base font-bold text-[#7B1E4A] tracking-tight">{t('reviewerRegistration.nda.heading')}</h3>

            <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-[4px] p-6 h-64 overflow-y-auto text-sm text-[#334155] leading-relaxed space-y-4">
                <h4 className="font-bold text-center mb-4 text-[#0F172A] text-base">{t('reviewerRegistration.nda.docTitle')}</h4>
                <p>{t('reviewerRegistration.nda.p1')}</p>

                <p><strong>{t('reviewerRegistration.nda.p2').split(':')[0]}:</strong> {t('reviewerRegistration.nda.p2').split(':')[1]}</p>
                <p><strong>{t('reviewerRegistration.nda.p3').split(':')[0]}:</strong> {t('reviewerRegistration.nda.p3').split(':')[1]}</p>
                <p><strong>{t('reviewerRegistration.nda.p4').split(':')[0]}:</strong> {t('reviewerRegistration.nda.p4').split(':')[1]}</p>
                <p><strong>{t('reviewerRegistration.nda.p5').split(':')[0]}:</strong> {t('reviewerRegistration.nda.p5').split(':')[1]}</p>
                <p><strong>{t('reviewerRegistration.nda.p6').split(':')[0]}:</strong> {t('reviewerRegistration.nda.p6').split(':')[1]}</p>

                <p className="mt-4 font-semibold text-center italic text-[#7B1E4A]">
                    {t('reviewerRegistration.nda.p7')}
                </p>
            </div>

            <div className="mt-1 bg-[#F8FAFC] border border-[#E5E7EB] p-3.5 rounded-[4px] flex items-center">
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={checked}
                            onChange={(e) => setChecked(e.target.checked)}
                            sx={{ color: '#94A3B8', '&.Mui-checked': { color: '#7B1E4A' } }}
                        />
                    }
                    label={<span className="text-sm font-medium text-[#0F172A]">{t('reviewerRegistration.nda.confirm')}</span>}
                />
            </div>

            <div className="mt-2 flex justify-end">
                <button
                    onClick={handleComplete}
                    disabled={!checked || isLoading}
                    className={`px-7 py-2.5 rounded-[4px] text-sm transition-colors flex items-center justify-center gap-2 font-semibold ${
                        checked
                            ? 'bg-[#7B1E4A] hover:bg-[#63173B] text-white cursor-pointer'
                            : 'bg-[#F1F5F9] text-[#94A3B8] border border-[#E5E7EB] cursor-not-allowed'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    {isLoading ? <CircularProgress size={16} color="inherit" /> : <CheckCircle size={16} />}
                    {t('reviewerRegistration.nda.acceptBtn')}
                </button>
            </div>
        </div>
    );
};

export default ReviewerNDA;
