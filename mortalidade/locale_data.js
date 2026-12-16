// Translations of displayed ICD-10 category descriptions, not independent classification editions.
(function(){
const codes={
 A09:['Diarrhoea and gastroenteritis of presumed infectious origin','Diarrea y gastroenteritis de presunto origen infeccioso'],
 A41:['Other septicaemia','Otras septicemias'],
 B20:['Human immunodeficiency virus [HIV] disease resulting in infectious and parasitic diseases','Enfermedad por virus de la inmunodeficiencia humana [VIH], resultante en enfermedades infecciosas y parasitarias'],
 B34:['Viral infection of unspecified site','Infección viral de sitio no especificado'],
 C34:['Malignant neoplasm of bronchus and lung','Tumor maligno de los bronquios y del pulmón'],
 C50:['Malignant neoplasm of breast','Tumor maligno de la mama'],
 C53:['Malignant neoplasm of cervix uteri','Tumor maligno del cuello del útero'],
 C71:['Malignant neoplasm of brain','Tumor maligno del encéfalo'],
 C91:['Lymphoid leukaemia','Leucemia linfoide'],
 C92:['Myeloid leukaemia','Leucemia mieloide'],
 E11:['Non-insulin-dependent diabetes mellitus','Diabetes mellitus no insulinodependiente'],
 E14:['Unspecified diabetes mellitus','Diabetes mellitus no especificada'],
 F10:['Mental and behavioural disorders due to use of alcohol','Trastornos mentales y del comportamiento debidos al uso de alcohol'],
 G30:['Alzheimer disease','Enfermedad de Alzheimer'],
 G40:['Epilepsy','Epilepsia'],
 G80:['Cerebral palsy','Parálisis cerebral'],
 G91:['Hydrocephalus','Hidrocefalia'],
 G93:['Other disorders of brain','Otros trastornos del encéfalo'],
 I10:['Essential (primary) hypertension','Hipertensión esencial (primaria)'],
 I21:['Acute myocardial infarction','Infarto agudo de miocardio'],
 I25:['Chronic ischaemic heart disease','Enfermedad isquémica crónica del corazón'],
 I50:['Heart failure','Insuficiencia cardíaca'],
 I61:['Intracerebral haemorrhage','Hemorragia intraencefálica'],
 I64:['Stroke, not specified as haemorrhage or infarction','Accidente cerebrovascular, no especificado como hemorrágico o isquémico'],
 J15:['Bacterial pneumonia, not elsewhere classified','Neumonía bacteriana, no clasificada en otra parte'],
 J18:['Pneumonia, organism unspecified','Neumonía, organismo no especificado'],
 J21:['Acute bronchiolitis','Bronquiolitis aguda'],
 J44:['Other chronic obstructive pulmonary disease','Otras enfermedades pulmonares obstructivas crónicas'],
 K70:['Alcoholic liver disease','Enfermedad alcohólica del hígado'],
 N39:['Other disorders of urinary system','Otros trastornos del sistema urinario'],
 O98:['Maternal infectious and parasitic diseases classifiable elsewhere but complicating pregnancy, childbirth and the puerperium','Enfermedades infecciosas y parasitarias maternas clasificables en otra parte pero que complican el embarazo, el parto y el puerperio'],
 P00:['Maternal conditions affecting fetus and newborn','Afecciones maternas que afectan al feto y al recién nacido'],
 P01:['Maternal complications of pregnancy affecting fetus and newborn','Complicaciones maternas del embarazo que afectan al feto y al recién nacido'],
 P02:['Complications of placenta, cord and membranes affecting fetus and newborn','Complicaciones de la placenta, el cordón y las membranas que afectan al feto y al recién nacido'],
 P07:['Disorders related to short gestation and low birth weight, not elsewhere classified','Trastornos relacionados con la duración corta de la gestación y el bajo peso al nacer, no clasificados en otra parte'],
 P21:['Birth asphyxia','Asfixia del nacimiento'],
 P22:['Respiratory distress of newborn','Dificultad respiratoria del recién nacido'],
 P24:['Neonatal aspiration syndromes','Síndromes de aspiración neonatal'],
 P36:['Bacterial sepsis of newborn','Sepsis bacteriana del recién nacido'],
 P77:['Necrotizing enterocolitis of fetus and newborn','Enterocolitis necrosante del feto y del recién nacido'],
 P96:['Other conditions originating in the perinatal period','Otras afecciones originadas en el período perinatal'],
 Q21:['Congenital malformations of cardiac septa','Malformaciones congénitas de los tabiques cardíacos'],
 Q23:['Congenital malformations of aortic and mitral valves','Malformaciones congénitas de las válvulas aórtica y mitral'],
 Q24:['Other congenital malformations of heart','Otras malformaciones congénitas del corazón'],
 Q25:['Congenital malformations of great arteries','Malformaciones congénitas de las grandes arterias'],
 Q33:['Congenital malformations of lung','Malformaciones congénitas del pulmón'],
 Q79:['Congenital malformations of the musculoskeletal system, not elsewhere classified','Malformaciones congénitas del sistema osteomuscular, no clasificadas en otra parte'],
 Q89:['Other congenital malformations, not elsewhere classified','Otras malformaciones congénitas, no clasificadas en otra parte'],
 Q91:['Edwards syndrome and Patau syndrome','Síndrome de Edwards y síndrome de Patau'],
 R54:['Senility','Senilidad'],
 R99:['Other ill-defined and unspecified causes','Otras causas mal definidas y no especificadas'],
 V23:['Motorcycle rider injured in collision with car, pick-up truck or van','Motociclista lesionado en colisión con automóvil, camioneta o furgoneta'],
 V24:['Motorcycle rider injured in collision with heavy transport vehicle or bus','Motociclista lesionado en colisión con vehículo de transporte pesado o autobús'],
 V29:['Motorcycle rider injured in other and unspecified transport accidents','Motociclista lesionado en otros accidentes de transporte y en accidentes no especificados'],
 V89:['Motor- or nonmotor-vehicle accident, type of vehicle unspecified','Accidente de vehículo motorizado o no motorizado, tipo de vehículo no especificado'],
 W69:['Drowning and submersion while in natural water','Ahogamiento y sumersión en aguas naturales'],
 W74:['Unspecified drowning and submersion','Ahogamiento y sumersión no especificados'],
 W78:['Inhalation of gastric contents','Inhalación de contenido gástrico'],
 W79:['Inhalation and ingestion of food causing obstruction of respiratory tract','Inhalación e ingestión de alimentos que causan obstrucción de las vías respiratorias'],
 X70:['Intentional self-harm (X70)','Lesión autoinfligida intencionalmente (X70)'],
 X93:['Assault by handgun discharge','Agresión con arma de fuego corta'],
 X95:['Assault by other or unspecified firearm discharge','Agresión con otra arma de fuego o arma no especificada'],
 X99:['Assault by sharp object','Agresión con objeto cortante o penetrante'],
 Y34:['Unspecified event, undetermined intent','Evento no especificado, de intención no determinada'],
 Y35:['Legal intervention','Intervención legal'],
 Y24:["Other and unspecified firearm discharge, undetermined intent", "Disparo de otras armas de fuego y de las no especificadas, de intención no determinada"],
 I69:["Sequelae of cerebrovascular disease", "Secuelas de enfermedades cerebrovasculares"],
 I11:["Hypertensive heart disease", "Enfermedad cardíaca hipertensiva"],
 P28:["Other respiratory conditions originating in the perinatal period", "Otras afecciones respiratorias originadas en el período perinatal"],
 V49:["Car occupant injured in other and unspecified transport accidents", "Ocupante de automóvil lesionado en otros accidentes de transporte y en los no especificados"],
 Y00:["Assault by blunt object", "Agresión con objeto contundente"],
 K74:["Fibrosis and cirrhosis of liver", "Fibrosis y cirrosis del hígado"],
 R98:["Unattended death", "Muerte sin asistencia"],
 Y09:["Assault by unspecified means", "Agresión por medios no especificados"],
 C16:["Malignant neoplasm of stomach", "Tumor maligno del estómago"],
 C61:["Malignant neoplasm of prostate", "Tumor maligno de la próstata"],
 W84:["Unspecified threat to breathing", "Riesgo no especificado para la respiración"],
 V09:["Pedestrian injured in other and unspecified transport accidents", "Peatón lesionado en otros accidentes de transporte y en los no especificados"],
 P39:["Other infections specific to the perinatal period", "Otras infecciones específicas del período perinatal"],
 E46:["Unspecified protein-energy malnutrition", "Desnutrición proteicoenergética no especificada"],
 P23:["Congenital pneumonia", "Neumonía congénita"],
 INV:['Invalid or malformed code','Código inválido o mal formado'],
 SEM:['Missing underlying cause','Causa básica ausente']
};
const chapters={
 'Doenças infecciosas e parasitárias':['Infectious and parasitic diseases','Enfermedades infecciosas y parasitarias'],
 'Afecções perinatais':['Perinatal conditions','Afecciones perinatales'],
 'Causas externas':['External causes','Causas externas'],
 'Doenças circulatórias':['Circulatory diseases','Enfermedades circulatorias'],
 'Doenças respiratórias':['Respiratory diseases','Enfermedades respiratorias'],
 'Neoplasias':['Neoplasms','Neoplasias']
};
const child={
 infantil:[['Infant mortality','Under 1 completed year'],['Mortalidad infantil','Menores de 1 año cumplido']],
 neonatal:[['Neonatal mortality','0–27 completed days of life'],['Mortalidad neonatal','0–27 días cumplidos de vida']],
 precoce:[['Early neonatal mortality','0–6 completed days of life'],['Mortalidad neonatal precoz','0–6 días cumplidos de vida']],
 tardia:[['Late neonatal mortality','7–27 completed days of life'],['Mortalidad neonatal tardía','7–27 días cumplidos de vida']],
 pos:[['Post-neonatal mortality','28 completed days to under 1 year'],['Mortalidad posneonatal','28 días cumplidos a menos de 1 año']]
};
const context={
 '0':['Perinatal conditions and congenital malformations should be examined separately from deaths at ages 1–4 years. The direct ratio for childhood uses live births in the same year.','Las afecciones perinatales y malformaciones congénitas deben examinarse por separado de las defunciones entre 1 y 4 años. La razón directa en la niñez utiliza los nacidos vivos del mismo año.'],
 infantil:['Infant mortality includes deaths under one completed year and their subcomponents; denominators are live births in the year.','La mortalidad infantil comprende las defunciones de menores de un año cumplido y sus subcomponentes; los denominadores son los nacidos vivos del año.'],
 neonatal:['The neonatal period (0–27 days) is particularly relevant for monitoring perinatal conditions and newborn care.','El período neonatal (0–27 días) es especialmente relevante para la vigilancia de afecciones perinatales y la atención al recién nacido.'],
 precoce:['The early component examines deaths during the first seven completed days, associated with pregnancy, childbirth and neonatal adaptation.','El componente precoz permite examinar las defunciones durante los primeros siete días cumplidos, período asociado con el embarazo, el parto y la adaptación neonatal.'],
 tardia:['In the late neonatal component, investigation of causes and circumstances of death complements information on the underlying cause.','En el componente neonatal tardío, la investigación de las causas y circunstancias de la defunción complementa la información sobre la causa básica.'],
 pos:['Post-neonatal analysis distinguishes deaths from 28 completed days to under one year from deaths in the neonatal period.','El análisis posneonatal distingue las defunciones desde los 28 días cumplidos hasta menos de un año de las del período neonatal.'],
 young:['Recorded causes should be interpreted in light of the low absolute number of deaths at these ages and differences between clinical conditions and external causes.','Las causas registradas deben interpretarse considerando la baja frecuencia absoluta de defunciones a estas edades y las diferencias entre las afecciones clínicas y las causas externas.'],
 external:['At these ages, surveillance of external causes and better ascertainment of circumstances are relevant. The aggregate ranking does not establish individual risk or causal factors.','A estas edades, son relevantes la vigilancia de las causas externas y la mejor caracterización de las circunstancias. La clasificación agregada no informa sobre el riesgo individual ni sobre factores causales.'],
 transition:['The distribution informs the age-related transition in causes, but does not establish causality or the prevalence of comorbidities.','La distribución informa sobre la transición etaria en la composición de las causas, pero no establece causalidad ni prevalencia de comorbilidades.'],
 older:['In older populations, the selected underlying cause does not represent all coexisting conditions. Comparisons between age groups require the appropriate denominator.','En la población mayor, la causa básica seleccionada no representa todas las afecciones coexistentes. La comparación entre grupos requiere el denominador específico.'],
 oldest:['At the oldest ages, the quality of age reporting requires attention. No group-specific rate was calculated because the available population projection combines ages 90 and older.','Las edades más avanzadas requieren atención a la calidad de la declaración de edad. No se calculó la tasa específica porque la proyección disponible agrupa las edades de 90 años o más.']
};
const narratives2025={
 '0':['The large share of conditions originating in the perinatal period highlights the importance of separating infant and neonatal deaths from those at ages 1–4 years. Categories P00–P96 may be underlying causes of non-fetal deaths; fetal deaths are excluded.','La elevada participación de las afecciones originadas en el período perinatal destaca la importancia de separar las defunciones infantiles y neonatales de las ocurridas entre 1 y 4 años. Las categorías P00–P96 pueden ser causas básicas de defunciones no fetales; se excluyen las muertes fetales.'],
 '5':['The lower absolute frequency compared with early childhood must be interpreted alongside population exposure. Neoplasms, neurological conditions and infections are among the most frequent causes; differences in category and age should guide specific analyses.','La menor frecuencia absoluta respecto a la primera infancia debe interpretarse junto con la exposición poblacional. Las neoplasias, afecciones neurológicas e infecciones figuran entre las causas más frecuentes; las diferencias de categoría y edad deben orientar análisis específicos.'],
 '10':['External causes and neurological conditions are among the leading categories. Interpretation requires detail on sex, circumstances and information quality, without drawing individual inferences from national aggregates.','Las causas externas y las afecciones neurológicas figuran entre las categorías principales. Su interpretación exige detalles sobre sexo, circunstancias y calidad de la información, sin inferir factores individuales a partir de agregados nacionales.'],
 '15':['External causes occupy central positions in the mortality profile. The underlying cause identifies the broad nature of the recorded event but does not establish the social conditions or individual circumstances leading to it.','Las causas externas ocupan posiciones centrales en el perfil de mortalidad. La causa básica identifica la naturaleza general del evento registrado, pero no establece las condiciones sociales ni las circunstancias individuales que lo originaron.'],
 '20':['External causes remain predominant, with categories of undetermined intent among the main records. Better ascertainment of the circumstances of death is particularly relevant for prevention studies.','El perfil mantiene el predominio de causas externas, con categorías de intención no determinada entre los principales registros. La mejor caracterización de las circunstancias de la defunción es especialmente relevante para estudios de prevención.'],
 '25':['The composition combines external causes and clinical conditions, including infections. Subsequent analyses should stratify rates by sex, territory and socioeconomic characteristics to interpret inequalities.','La composición combina causas externas y afecciones clínicas, incluidas las infecciosas. Para interpretar desigualdades, análisis posteriores deben estratificar las tasas por sexo, territorio y características socioeconómicas.'],
 '30':['The profile includes external causes and chronic or infectious diseases. External causes and myocardial infarction among the leading categories suggest the need to examine both sets separately.','El perfil incluye causas externas y enfermedades crónicas o infecciosas. La presencia simultánea de causas externas e infarto entre las categorías principales sugiere examinar ambos conjuntos por separado.'],
 '35':['Cardiovascular diseases and neoplasms appear alongside external causes among the most frequent records, indicating an age-related change in composition, not a causal conclusion about individual trajectories.','Las enfermedades cardiovasculares y las neoplasias figuran junto con las causas externas entre los registros más frecuentes, lo que configura un cambio en la composición etaria, no una conclusión causal sobre trayectorias individuales.'],
 '40':['Myocardial infarction becomes the leading three-character category. External causes remain among the most frequent, alongside neoplasms and other diseases; the distribution is not equivalent to the prevalence of those conditions.','El infarto ocupa el primer lugar entre las categorías de tres caracteres. Las causas externas permanecen entre las más frecuentes, junto con neoplasias y otras enfermedades; la composición no equivale a la prevalencia de dichas afecciones.'],
 '45':['Circulatory diseases, neoplasms and metabolic disorders become more prominent, while external causes persist. The high frequency of R99 limits the specificity of some comparisons.','Las enfermedades circulatorias, neoplasias y alteraciones metabólicas adquieren mayor peso, sin desaparecer las causas externas. La elevada frecuencia de R99 limita la especificidad de parte de las comparaciones.'],
 '50':['Myocardial infarction leads recorded mortality. Neoplasms, diabetes and liver disease among the leading categories indicate a heterogeneous distribution of chronic diseases and other conditions.','El infarto lidera la mortalidad registrada. La presencia de neoplasias, diabetes y enfermedades hepáticas entre las primeras categorías indica una distribución heterogénea de enfermedades crónicas y otras afecciones.'],
 '55':['Cardiovascular and respiratory diseases, neoplasms and diabetes account for much of recorded mortality. The category ranking does not sum the remaining categories of each chapter or disease group.','Las enfermedades cardiovasculares y respiratorias, las neoplasias y la diabetes componen una parte importante de las causas registradas. La clasificación por categoría no suma las demás categorías de cada capítulo o grupo de enfermedad.'],
 '60':['Chronic diseases predominate, with malignant neoplasm of bronchus and lung among the leading categories. Analysis of underlying causes is not equivalent to measurement of multimorbidity.','Predominan las enfermedades crónicas, con el tumor maligno de los bronquios y del pulmón entre las categorías principales. El análisis de la causa básica no equivale a medir la multimorbilidad.'],
 '65':['Myocardial infarction, pneumonia, lung neoplasms and chronic pulmonary disease occupy prominent positions. Unspecified codes may reflect limitations in investigation and certification; they were not automatically corrected.','El infarto, la neumonía, el tumor maligno de pulmón y la enfermedad pulmonar crónica ocupan posiciones relevantes. Los códigos inespecíficos pueden reflejar limitaciones de investigación y certificación; no se corrigieron automáticamente.'],
 '70':['Circulatory, respiratory and metabolic categories predominate. Absolute counts must be interpreted in light of the smaller population at older ages.','Predominan las categorías circulatorias, respiratorias y metabólicas. Los valores absolutos deben interpretarse considerando que la población disminuye a edades más avanzadas.'],
 '75':['Cardiovascular and respiratory diseases, diabetes and neurological conditions, including Alzheimer disease, are represented. Risk assessment requires the corresponding age-specific denominator.','El perfil combina enfermedades cardiovasculares y respiratorias, diabetes y afecciones neurológicas, incluida la enfermedad de Alzheimer. La evaluación del riesgo requiere el denominador correspondiente al grupo.'],
 '80':['Unspecified pneumonia overtakes myocardial infarction in frequency. Alzheimer disease and urinary system disorders account for larger shares of the ranking. Limited diagnostic specificity must be considered in interpretation.','La neumonía no especificada supera al infarto en frecuencia. La enfermedad de Alzheimer y los trastornos urinarios adquieren mayor participación en la clasificación. La limitada especificidad de algunas causas debe considerarse al interpretar el perfil.'],
 '85':['Pneumonia remains the leading category and Alzheimer disease ranks highly. The underlying cause selected on the certificate does not necessarily reflect all coexisting clinical conditions.','La neumonía sigue ocupando el primer lugar y la enfermedad de Alzheimer se sitúa en una posición elevada. La causa básica seleccionada en el certificado no representa necesariamente todas las afecciones clínicas coexistentes.'],
 '90':['Pneumonia, Alzheimer disease and urinary system disorders are relevant recorded categories. IBGE population projections combine ages 90 and older, preventing a separate rate for this group in this analysis.','La neumonía, la enfermedad de Alzheimer y los trastornos del sistema urinario son categorías relevantes de la mortalidad registrada. Las proyecciones del IBGE agrupan las edades de 90 años o más, lo que impide estimar una tasa separada para este grupo.'],
 '95':['Respiratory, neurological and circulatory categories predominate among recorded deaths at ages 95 and older. The population denominator for ages 95–99 is not separately published in the projection table used.','Entre las defunciones registradas a partir de los 95 años predominan las categorías respiratorias, neurológicas y circulatorias. El denominador poblacional de 95–99 años no se publicó por separado en la tabla de proyecciones utilizada.'],
 '100':['The frequency of pneumonia, hypertension and senility must be interpreted with certification limitations and possible age errors at the oldest ages. Eleven records with ages 120 or older were retained and flagged.','La frecuencia de neumonía, hipertensión y senilidad debe interpretarse considerando las limitaciones de certificación y posibles errores de edad a edades extremas. Se conservaron y señalaron once registros de 120 años o más.'],
 infantil:['Mortality under one year combines neonatal and post-neonatal deaths. Perinatal conditions and congenital malformations are central to the analysis; the components should be studied separately.','La mortalidad en menores de un año reúne las defunciones neonatales y posneonatales. Las afecciones perinatales y las malformaciones congénitas son centrales para el análisis; los componentes deben estudiarse por separado.'],
 neonatal:['Perinatal causes lead deaths during the first month of life (0–27 completed days). Neonatal deaths comprise the early and late components, excluding post-neonatal deaths.','Las causas perinatales lideran las defunciones durante el primer mes de vida (0–27 días cumplidos). Las muertes neonatales comprenden los componentes precoz y tardío, excluidas las posneonatales.'],
 precoce:['Perinatal categories predominate in the first seven completed days of life. This component is especially informative for monitoring conditions of pregnancy, childbirth and the immediately postnatal period.','En los primeros siete días cumplidos de vida predominan las categorías perinatales. Este componente es especialmente informativo para vigilar las condiciones del embarazo, el parto y el período inmediatamente posterior al nacimiento.'],
 tardia:['Between 7 and 27 completed days, the profile includes neonatal sepsis and other perinatal conditions. Underlying-cause classification cannot attribute causality to specific procedures.','Entre 7 y 27 días cumplidos, el perfil incluye sepsis neonatal y otras afecciones perinatales. La clasificación por causa básica no permite atribuir causalidad a procedimientos específicos.'],
 pos:['From 28 completed days to under one year, the profile changes compared with the neonatal component, with more respiratory, congenital and infectious causes. Prevention and surveillance require examination of specific causes.','Entre los 28 días cumplidos y menos de un año, el perfil cambia respecto al componente neonatal, con mayor presencia de causas respiratorias, congénitas e infecciosas. La prevención y la vigilancia requieren examinar causas específicas.']
};
function translate(datasets,lang){
 if(lang==='pt')return datasets;
 const i=lang==='en'?0:1, locale=i===0?'en-US':'es-ES', nf=new Intl.NumberFormat(locale),df=new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
 const rows=arr=>arr.map(([code,label,count])=>{if(!codes[code])throw Error('Missing ICD translation: '+code);return [code,codes[code][i],count]});
 const ctx=id=>context[id]||context[Number(id)<15?'young':Number(id)<40?'external':Number(id)<60?'transition':Number(id)<90?'older':'oldest'];
 return Object.fromEntries(Object.entries(datasets).map(([year,d])=>{
   const profiles=d.profiles.map(p=>{
     let title,subtitle;
     if(p.kind==='age'){let a=Number(p.id);title=i===0?(a===100?'100 years or older':a+'–'+(a+4)+' years'):(a===100?'100 años o más':a+' a '+(a+4)+' años');subtitle=i===0?'Five-year age group (2022 Census)':'Grupo quinquenal de edad (Censo 2022)';}
     else [title,subtitle]=child[p.id][i];
     const top=rows(p.top),[a,b]=top,pct=n=>df.format(100*n/p.total)+'%',totalTop=top.reduce((s,r)=>s+r[2],0);
     let analysis= Number(year)===2025?narratives2025[p.id][i] : i===0?
       `In ${year}, ${a[0]} (${a[1]}) ranked first with ${nf.format(a[2])} deaths (${pct(a[2])}), followed by ${b[0]} (${b[1]}) with ${nf.format(b[2])} (${pct(b[2])}). The top ten categories accounted for ${pct(totalTop)} of deaths. ${ctx(p.id)[i]}`:
       `En ${year}, ${a[0]} (${a[1]}) ocupó el primer lugar con ${nf.format(a[2])} defunciones (${pct(a[2])}), seguido de ${b[0]} (${b[1]}) con ${nf.format(b[2])} (${pct(b[2])}). Las diez primeras categorías representaron el ${pct(totalTop)} de las defunciones. ${ctx(p.id)[i]}`;
     return {...p,title,subtitle,unit:p.unit==='nascidos vivos'?(i===0?'live births':'nacidos vivos'):(i===0?'inhabitants':'habitantes'),top,chapters:p.chapters.map(([k,n])=>[chapters[k][i],n]),analysis};
   });
   const status=Number(year)===2025?(i===0?'Preliminary data':'Datos preliminares'):(i===0?'Published edition (not labelled preliminary)':'Edición publicada (sin etiqueta de preliminar)');
   return [year,{...d,status,national:rows(d.national),profiles}];
 }));
}
window.localizeMortalityData=translate;
})();
