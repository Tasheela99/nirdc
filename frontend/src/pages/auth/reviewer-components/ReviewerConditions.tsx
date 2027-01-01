import React, { useState } from "react";
import { Checkbox, FormControlLabel, CircularProgress } from "@mui/material";
import { CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Props {
    completed: boolean;
    onComplete: () => void | Promise<void>;
}

const ReviewerConditions: React.FC<Props> = ({ completed, onComplete }) => {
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
            <h3 className="text-base font-bold text-[#7B1E4A] tracking-tight">{t('reviewerRegistration.conditions.heading')}</h3>
            <div className="text-[#475569] text-sm leading-relaxed space-y-3">
                <p>{t('reviewerRegistration.conditions.p1')}</p>
                <ul className="list-disc space-y-2 ml-4">
                    <li>{t('reviewerRegistration.conditions.c1')}</li>
                    <li>{t('reviewerRegistration.conditions.c2')}</li>
                    <li>{t('reviewerRegistration.conditions.c3')}</li>
                    <li>{t('reviewerRegistration.conditions.c4')}</li>
                    <li>{t('reviewerRegistration.conditions.c5')}</li>
                </ul>
            </div>

            <div className="mt-2 bg-[#F8FAFC] border border-[#E5E7EB] p-3.5 rounded-[4px] flex items-center">
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={checked}
                            onChange={(e) => setChecked(e.target.checked)}
                            sx={{ color: '#94A3B8', '&.Mui-checked': { color: '#7B1E4A' } }}
                        />
                    }
                    label={<span className="text-sm text-[#0F172A] font-medium">{t('reviewerRegistration.conditions.confirm')}</span>}
                />
            </div>

            <div className="mt-2 flex justify-end">
                <button
                    onClick={handleComplete}
                    disabled={!checked || isLoading}
                    className={`px-6 py-2.5 rounded-[4px] text-sm font-semibold transition-colors flex items-center gap-2 ${
                        checked
                            ? 'bg-[#7B1E4A] hover:bg-[#63173B] text-white cursor-pointer'
                            : 'bg-[#F1F5F9] text-[#94A3B8] border border-[#E5E7EB] cursor-not-allowed'
                    }`}
                >
                    {isLoading ? <CircularProgress size={16} color="inherit" /> : <CheckCircle size={16} />}
                    {t('reviewerRegistration.buttons.confirmProceed')}
                </button>
            </div>
        </div>
    );
};

export default ReviewerConditions;
