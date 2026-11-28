const [tens,ones]=await Promise.all([new Roll("1d6").evaluate(),new Roll("1d6").evaluate()]);
await ChatMessage.create({rolls:[tens,ones],content:`<h3>Номер d66: ${10*tens.total+ones.total}</h3><p>Десятки: ${tens.total}; единицы: ${ones.total}.</p>`});
