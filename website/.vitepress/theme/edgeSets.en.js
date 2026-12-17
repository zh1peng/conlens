export const resources = {
  'pet/receptor-react': 'PET binding · REACT',
  'pet/receptor-hansen': 'PET binding · Hansen',
  'pet/synaptic-density': 'Synaptic density · SV2A',
  'pet/neuroimmune': 'Neuroimmune PET · TSPO',
  'pet/epigenetic': 'Epigenetic PET · HDAC',
  'gradients/functional-connectivity': 'Connectivity gradients',
  'microstructure/hcp-s1200': 'Microstructure · HCP',
  'electrophysiology/hcp-meg': 'Electrophysiology · MEG',
  'transcriptomics/gene-expression-pc1': 'Gene expression',
  'physiology/cerebral-metabolism': 'Blood flow and metabolism',
  'development/cortical-expansion': 'Cortical expansion and scaling',
  'hierarchy/sensory-association-axis': 'Sensory–association axis',
}

export const networks = {
  Vis: 'Visual', SomMot: 'Somatomotor', DorsAttn: 'Dorsal attention',
  SalVentAttn: 'Salience / ventral attention', Limbic: 'Limbic',
  Cont: 'Frontoparietal control', Default: 'Default mode',
}

export const rules = {
  values: 'Regional values', distance: 'Single-map differences', profile: 'Multi-map profiles',
  highest: 'Highest values', lowest: 'Lowest values',
  closest: 'Smallest difference', farthest: 'Largest difference',
  most_similar: 'Most similar profiles', least_similar: 'Least similar profiles',
}

const features = {
  cortical_thickness: 'Cortical thickness', t1w_t2w_ratio: 'T1w/T2w ratio',
  gene_expression_pc1: 'Gene expression PC1', sensory_association_axis: 'Sensory–association axis',
  hill_devexp: 'Development · Hill', hill_evoexp: 'Evolution · Hill', xu_evoexp: 'Evolution · Xu',
  reardon_scaling_hcp: 'Areal scaling · HCP', reardon_scaling_nih: 'Areal scaling · NIH',
  reardon_scaling_pnc: 'Areal scaling · PNC',
  meg_delta: 'Delta power', meg_theta: 'Theta power', meg_alpha: 'Alpha power',
  meg_beta: 'Beta power', meg_gamma1: 'Low gamma power', meg_gamma2: 'High gamma power',
  meg_timescale: 'Intrinsic timescale',
  raichle_cbf: 'Blood flow · Raichle', raichle_cbv: 'Blood volume · Raichle',
  raichle_cmro2: 'Oxygen use · Raichle', raichle_cmrglc: 'Glucose use · Raichle',
  satterthwaite_meancbf: 'Mean flow · Satterthwaite', castrillon_cmrglc: 'Glucose use · Castrillon',
  sv2a_ucbj: 'SV2A', tspo_pbr28: 'TSPO', hdac_class1_martinostat: 'Class I HDAC',
}

export function featureLabel(id) {
  return id.startsWith('fcgradient') ? 'Gradient ' + Number(id.slice(-2)) : features[id] ?? id
}

const targets = {
  '5-HT1a': 'serotonin 5-HT1A receptor', '5-HT1b': 'serotonin 5-HT1B receptor',
  '5-HT2a': 'serotonin 5-HT2A receptor', '5-HT4': 'serotonin 5-HT4 receptor',
  '5-HT6': 'serotonin 5-HT6 receptor', '5-HTT': 'serotonin transporter',
  a4b2: 'nicotinic α4β2 receptor', CB1: 'cannabinoid CB1 receptor',
  D1: 'dopamine D1 receptor', D2: 'dopamine D2 receptor', DAT: 'dopamine transporter',
  GABAa: 'GABA-A receptor', H3: 'histamine H3 receptor',
  KOR: 'κ-opioid receptor', M1: 'muscarinic M1 receptor',
  mGluR5: 'metabotropic glutamate receptor 5', MOR: 'μ-opioid receptor',
  NET: 'norepinephrine transporter', VAChT: 'vesicular acetylcholine transporter',
}

const definitions = {
  cortical_thickness: 'Thickness measures the distance in millimeters from the gray–white matter boundary to the outer cortical surface.',
  t1w_t2w_ratio: 'The ratio of T1-weighted to T2-weighted MRI signal provides an indirect measure of cortical myelin.',
  gene_expression_pc1: 'PC1 captures the largest pattern of variation in regional gene expression. A high score need not mean higher expression of every gene.',
  sensory_association_axis: 'Low scores place regions near the sensory end of the cortical hierarchy and high scores near association cortex.',
  hill_devexp: 'Developmental expansion describes how much local cortical area grows between birth and adulthood.',
  evoexp: 'Evolutionary expansion measures how much larger each cortical area is in humans relative to its counterpart in another species.',
  scaling: 'Areal scaling describes how local surface area changes with total cortical area across individuals.',
  meg_timescale: 'A longer intrinsic timescale means that MEG activity stays correlated with its past values for longer.',
  cbf: 'Blood flow measures the volume of blood reaching a given amount of brain tissue per unit time.',
  cbv: 'Blood volume measures the amount of blood present in a given amount of brain tissue.',
  cmro2: 'Oxygen metabolism measures how quickly brain tissue consumes oxygen.',
  cmrglc: 'Glucose metabolism measures how quickly brain tissue consumes glucose.',
  sv2a_ucbj: 'The PET tracer binds to SV2A, a protein on synaptic vesicles. Binding serves as a proxy for synaptic density.',
  tspo_pbr28: 'The map shows relative uptake of a PET tracer targeting the mitochondrial translocator protein TSPO.',
  hdac_class1_martinostat: 'PET binding reflects the distribution of class I histone deacetylases, enzymes involved in regulating gene expression.',
}

export function explainMap(resource, id, keep, profile) {
  const target = targets[id]
  const label = featureLabel(id).split(' · ')[0]
  const key = id.split('_')[1]
  const profileRule = keep === 'most_similar' || keep === 'least_similar'
  let meaning, pair
  if (profileRule) {
    const euclidean = profile.metric === 'euclidean'
    const type = target ? 'receptor and transporter' : 'regional'
    meaning = euclidean
      ? 'Standardized thickness and T1w/T2w ratio give each region two coordinates. Nearby points have similar microstructure.'
      : `${profile.scaling === 'zscore' ? 'Standardize each map across regions. ' : ''}Compare the ${profile.names.length} ${type} values at each end. Pearson correlation is higher when the same features rise and fall together.`
    pair = (keep === 'most_similar' ? 'similar ' : 'dissimilar ') + (euclidean ? 'microstructure' : type + ' profiles')
  } else {
    if (target) {
      meaning = resource === 'pet/receptor-react'
        ? `For relative abundance, rescale each region’s mean PET binding for the ${target} from 0 (lowest) to 1 (highest) on a linear scale.${['5-HT4', '5-HT6', 'a4b2', 'D1', 'H3', 'KOR', 'M1'].includes(id) ? '' : ' For multiple studies, weight each scaled map by sample size.'}`
        : `For each region, subtract the cortical mean from ${target} binding and divide by the standard deviation. Pool study maps by sample size and standardize again.`
    } else if (id.startsWith('fcgradient')) {
      meaning = `${label} places each region along an axis derived from its pattern of functional connectivity with the rest of the brain.`
    } else if (id.startsWith('meg_') && id !== 'meg_timescale') {
      meaning = `${label} measures the strength of MEG oscillations in this frequency band.`
    } else {
      meaning = definitions[id] ?? definitions[key === 'meancbf' ? 'cbf' : key]
    }
    const measure = target ? id + ' binding' : id.startsWith('fcgradient') ? label + ' scores'
      : id.endsWith('evoexp') ? 'evolutionary expansion' : id === 'hill_devexp' ? 'developmental expansion'
      : ['SV2A', 'TSPO', 'Class I HDAC'].includes(label) ? label + ' signal'
      : id === 'gene_expression_pc1' ? 'gene expression PC1 scores'
      : id === 'sensory_association_axis' ? 'sensory–association ranks'
      : label === 'T1w/T2w ratio' ? label : label.toLowerCase()
    const direction = { highest: 'high', lowest: 'low', closest: 'similar', farthest: 'contrasting' }
    pair = direction[keep] + ' ' + measure
  }
  return { meaning, question: `Do connections that correlate positively with symptom scores tend to link regions with ${pair}?` }
}
