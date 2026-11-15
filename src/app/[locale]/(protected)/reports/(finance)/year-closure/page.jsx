'use client'

import FormButton from '@/components/FormButton'
import Form from 'next/form'
import { redirect, RedirectType } from 'next/navigation'
import { useTranslations } from 'next-intl'
import styles from '@/styles/reports/main.module.css'
import { PermissionGate } from '@/components/PermissionGate'
import { DynamicOptionsInput } from '@/components/inputs'

function page() {
    const t = useTranslations("reports")
    const handleSubmit = async (e) => {
        e.preventDefault()
        const formData = new FormData(e.target);
        const year_closre_instance = formData.get('year-closure');

        redirect(`/reports/year-closure/${year_closre_instance}`, RedirectType.push)
    }

    return (
        // <PermissionGate>
            <Form onSubmit={handleSubmit} className={styles.form}>
                <h1 className='text-2xl font-bold mb-2'>Year Closure</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <DynamicOptionsInput
                        url={'/api/year-closure/closure-periods/?s='}
                        name={`year-closure`}
                        customLoadOptions={(resData, callback) => resData?.results.map((obj) => ({
                            value: obj.id,
                            label: obj.id + ', ' + obj.from_date + ', ' + obj.to_date || obj.obj_representation || ' - ',
                        }))}
                        placeholder={"select period instance"}
                    />
                </div>

                <FormButton
                    type="submit"
                    variant="secondary"
                    size="md"
                    bgColor="bg-blue-500 dark:bg-blue-600"
                    hoverBgColor="bg-blue-700 dark:bg-blue-800"
                    textColor="text-white dark:text-gray-100"
                    className="w-full z-0 mt-4"
                >
                    {t("generate")}
                </FormButton>
            </Form>
        // </PermissionGate>
    )
}

export default page
