import React, { useRef } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Props {
    file: File | null;
    onFileChange: (file: File | null) => void;
}

const ReviewerCVUpload: React.FC<Props> = ({ file, onFileChange }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { t } = useTranslation();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.size > 10 * 1024 * 1024) {
                alert(t('reviewerRegistration.cvUpload.sizeError'));
                return;
            }
            onFileChange(selectedFile);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const selectedFile = e.dataTransfer.files[0];
            if (selectedFile.size > 10 * 1024 * 1024) {
                alert(t('reviewerRegistration.cvUpload.sizeError'));
                return;
            }
            onFileChange(selectedFile);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    return (
        <div className="space-y-4 py-2">
            <p className="text-sm text-[#475569]">
                {t('reviewerRegistration.cvUpload.instructions')}
            </p>

            {!file ? (
                <div
                    role="button"
                    tabIndex={0}
                    className="border-2 border-dashed border-[#CBD5E1] rounded-[4px] p-8 text-center bg-[#F8FAFC] hover:bg-[#FDF2F7]/50 hover:border-[#7B1E4A] transition-colors cursor-pointer group"
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                        }
                    }}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                    />
                    <div className="w-12 h-12 bg-white rounded-[4px] flex items-center justify-center mx-auto mb-4 border border-[#E5E7EB] group-hover:border-[#7B1E4A]/40 transition-colors">
                        <UploadCloud size={24} className="text-[#7B1E4A]" />
                    </div>
                    <h4 className="text-sm font-bold text-[#0F172A] mb-1">
                        {t('reviewerRegistration.cvUpload.dragDrop')}
                    </h4>
                    <p className="text-xs text-[#64748B] max-w-xs mx-auto">
                        {t('reviewerRegistration.cvUpload.formats')}
                    </p>
                </div>
            ) : (
                <div className="bg-[#F8FAFC] border border-[#E5E7EB] p-4 rounded-[4px] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#FDF2F7] border border-[#F3D6E4] rounded-[4px] flex items-center justify-center text-[#7B1E4A]">
                            <FileText size={19} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-[#0F172A]">{file.name}</p>
                            <p className="text-xs text-[#64748B]">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => onFileChange(null)}
                        aria-label="Remove uploaded CV"
                        className="p-1.5 hover:bg-slate-200 rounded-[4px] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default ReviewerCVUpload;
